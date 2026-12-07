# frozen_string_literal: true

require 'minitest/autorun'
require 'tmpdir'
require 'fileutils'
require 'stringio'
require 'jekyll'
require_relative '../scripts/scaffold_wiki_version'
require_relative '../_plugins/wiki_module_loader'
require_relative '../_plugins/wiki_details_loader'

class ScaffoldWikiVersionTest < Minitest::Test
  def setup
    @root = Dir.mktmpdir
    @out = StringIO.new
    write('_data/minecraft_mods.yml', "- id: examplemod\n  title: Example Mod\n  wiki_available_minecraft_versions: 1.2.0, 1.9.0\n")
    write('minecraft-mod/example-mod/wiki/1.2.0/home.md', frontmatter('home'))
    write('minecraft-mod/example-mod/wiki/1.9.0/home.md', frontmatter('home'))
    write('_data/examplemod/recipes/1-9-0/example.json', '{}')
  end

  def teardown
    FileUtils.remove_entry(@root)
  end

  def test_creates_missing_stubs_and_preserves_existing_on_rerun
    existing = 'Existing content'
    write('minecraft-mod/example-mod/wiki/1.10.0/home.md', existing)
    run_scaffold
    assert_equal existing, File.read(path('minecraft-mod/example-mod/wiki/1.10.0/home.md'))
    %w[item-details block-details recipes].each do |name|
      content = File.read(path("minecraft-mod/example-mod/wiki/1.10.0/#{name}.md"))
      assert_includes content, "layout: minecraft-mod/wiki/#{name}"
      assert_includes content, 'minecraft_version: "1.10.0"'
    end
    run_scaffold
    assert_equal existing, File.read(path('minecraft-mod/example-mod/wiki/1.10.0/home.md'))
    assert_includes @out.string, 'source: 1.9.0'
    assert_includes @out.string, 'wiki_available_minecraft_versions: 1.2.0, 1.9.0, 1.10.0'
    assert_includes @out.string, 'Recipes: missing'
  end

  def test_two_component_version_is_parsed_as_a_string
    run_scaffold(version: '1.22')
    WikiVersionScaffold::FILES.each do |name|
      content = File.read(path("minecraft-mod/example-mod/wiki/1.22/#{name}.md"))
      frontmatter = content.match(/\A---\s*\r?\n(.*?)^---\s*\r?\n/m)[1]
      assert_equal '1.22', YAML.safe_load(frontmatter)['minecraft_version']
    end
  end

  def test_scaffolded_pages_build_with_shared_wiki_content
    layouts = File.expand_path('../_layouts/minecraft-mod/wiki', __dir__)
    WikiVersionScaffold::FILES.each do |name|
      write("_layouts/minecraft-mod/wiki/#{name}.html", File.read(File.join(layouts, "#{name}.html")))
    end
    FileUtils.mkdir_p(path('_includes/minecraft-mod'))
    FileUtils.cp_r(File.expand_path('../_includes/minecraft-mod/wiki', __dir__), path('_includes/minecraft-mod'))
    write('_layouts/minecraft-mod/wiki/base.html', '{{ content }}')
    write('minecraft-mod/example-mod/wiki/intro.md', 'Shared home for {{ page.minecraft_version }}')
    %w[item-details block-details].each do |name|
      write("minecraft-mod/example-mod/wiki/_shared/#{name}.md", "---\n---\nShared #{name} for {{ page.minecraft_version }}")
    end

    metadata_before = File.binread(path('_data/minecraft_mods.yml'))
    run_scaffold
    assert_equal metadata_before, File.binread(path('_data/minecraft_mods.yml'))
    destination = File.join(@root, '_output')
    site = Jekyll::Site.new(Jekyll.configuration('source' => @root, 'destination' => destination, 'quiet' => true))
    site.process

    WikiVersionScaffold::FILES.each do |name|
      output_path = File.join(destination, "examplemod/wiki/1.10.0/#{name}.html")
      assert File.file?(output_path), "Missing built route #{output_path}"
      output = File.read(output_path)
      expected = name == 'home' ? 'Shared home for 1.10.0' : "Shared #{name} for 1.10.0"
      assert_includes output, expected unless name == 'recipes'
      assert_includes output, 'Recipes' if name == 'recipes'
    end
    refute File.exist?(File.join(destination, 'minecraft-mod/example-mod/wiki/_shared/item-details.html'))
    refute File.exist?(File.join(destination, 'minecraft-mod/example-mod/wiki/_shared/block-details.html'))
  end
  def test_dry_run_makes_no_changes_and_reports_overrides
    write('minecraft-mod/example-mod/wiki/1.9.0/item-details.md', frontmatter('item-details', "quick_links: []\nwiki_details_shared: false\n") + 'Local text')
    write('minecraft-mod/example-mod/wiki/1.9.0/features.md', 'Override')
    before = snapshot
    run_scaffold(dry_run: true)
    assert_equal before, snapshot
    %w[quick_links unusual\ frontmatter local\ body features.md Would\ create].each { |text| assert_includes @out.string, text }
  end

  def test_explicit_source_and_numeric_selection
    run_scaffold(from: '1.2.0', dry_run: true)
    assert_includes @out.string, 'source: 1.2.0'
    assert_raises(ArgumentError) { run_scaffold(from: '9.9.9') }
    assert_raises(ArgumentError) { run_scaffold(version: '1.0.0') }
    write('minecraft-mod/example-mod/wiki/1.09.0/home.md', frontmatter('home'))
    assert_raises(ArgumentError) { run_scaffold }
    run_scaffold(from: '1.9.0', dry_run: true)
  end

  def test_rejects_invalid_and_ambiguous_inputs_and_mono_wiki
    assert_raises(ArgumentError) { run_scaffold(version: '../escape') }
    assert_raises(ArgumentError) { WikiVersionScaffold.new(@root).run('../escape', '1.10.0') }
    FileUtils.mkdir_p(path('minecraft-mod/examplemod'))
    assert_raises(ArgumentError) { run_scaffold }
    FileUtils.rm_rf(path('minecraft-mod/examplemod'))
    File.open(path('_data/minecraft_mods.yml'), 'a') { |f| f.puts '  mono_wiki: true' }
    assert_raises(ArgumentError) { run_scaffold }
  end

  def test_rejects_symlink_target_without_writing
    outside = Dir.mktmpdir
    begin
      File.symlink(outside, path('minecraft-mod/example-mod/wiki/1.10.0'))
      assert_raises(ArgumentError) { run_scaffold }
      assert_empty Dir.children(outside)
    ensure
      FileUtils.remove_entry(outside)
    end
  rescue NotImplementedError, Errno::EPERM, Errno::EACCES
    skip 'Symlink creation unavailable'
  end

  def test_rejects_release_metadata_mono_wiki_including_aliases_without_writing
    write('_data/minecraft_mod_release_info.yml', "- example-mod:\n    mono_wiki: true\n")
    before = snapshot
    [true, false].each do |dry_run|
      error = assert_raises(ArgumentError) { run_scaffold(dry_run: dry_run) }
      assert_includes error.message, 'version-independent wiki'
      assert_equal before, snapshot
    end
  end

  private

  def path(relative)
    File.join(@root, relative)
  end

  def write(relative, content)
    FileUtils.mkdir_p(File.dirname(path(relative)))
    File.write(path(relative), content)
  end

  def frontmatter(name, extra = '')
    "---\nlayout: minecraft-mod/wiki/#{name}\ntitle: Test\nmod_id: examplemod\nminecraft_version: 1.9.0\npermalink: /test\n#{extra}---\n"
  end

  def run_scaffold(version: '1.10.0', **options)
    WikiVersionScaffold.new(@root, @out).run('examplemod', version, **options)
  end

  def snapshot
    Dir.glob(File.join(@root, '**', '*'), File::FNM_DOTMATCH).sort.map { |p| [p, File.file?(p) ? File.binread(p) : :directory] }
  end
end
