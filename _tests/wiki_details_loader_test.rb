# frozen_string_literal: true

require "minitest/autorun"
require "stringio"
require "tmpdir"
require "fileutils"
require "jekyll"
require_relative "../_plugins/wiki_details_loader"

class WikiDetailsLoaderTest < Minitest::Test
  def setup
    @root = Dir.mktmpdir("wiki-details")
    @source = File.join(@root, "source")
    @destination = File.join(@root, "output")
    FileUtils.mkdir_p(@source)
    write("_layouts/minecraft-mod/wiki/base.html", "{{ content }}")
    %w[item-details block-details].each do |name|
      source = File.expand_path("../_layouts/minecraft-mod/wiki/#{name}.html", __dir__)
      write("_layouts/minecraft-mod/wiki/#{name}.html", File.read(source))
    end
  end

  def teardown
    FileUtils.remove_entry(@root)
  end

  def test_shared_content_uses_page_context_and_quick_links_without_a_public_route
    %w[item-details block-details].each do |name|
      write("mod/wiki/_shared/#{name}.md", "---\nquick_links:\n  - href: shared\n    alt: Shared link\n---\n# {{ page.minecraft_version }}\n")
      write("mod/wiki/1.2/#{name}.md", page_front_matter(name))
    end

    build

    %w[item-details block-details].each do |name|
      output = File.read(File.join(@destination, "mod/wiki/1.2/#{name}.html"))
      assert_includes output, "<h1 id=\"12\">1.2</h1>"
      assert_includes output, 'href="#shared"'
      refute File.exist?(File.join(@destination, "mod/wiki/_shared/#{name}.html"))
    end
  end

  def test_local_content_and_quick_links_take_precedence_and_false_disables_fallback
    write("mod/wiki/_shared/block-details.md", "---\nquick_links:\n  - href: shared\n    alt: Shared\n---\nShared body")
    write("mod/wiki/1.2/block-details.md", page_front_matter("block-details", "quick_links: []\n"))
    write("mod/wiki/1.3/block-details.md", page_front_matter("block-details") + "Local body")
    write("mod/wiki/1.4/block-details.md", page_front_matter("block-details", "wiki_details_shared: false\n"))

    build

    empty_links = output_for("1.2", "block-details")
    assert_includes empty_links, "Shared body"
    refute_includes empty_links, "Quick Links:"
    assert_includes output_for("1.3", "block-details"), "Local body"
    refute_includes output_for("1.3", "block-details"), "Shared body"
    refute_includes output_for("1.4", "block-details"), "Shared body"
  end

  def test_missing_shared_file_logs_page_and_path
    write("mod/wiki/1.2/item-details.md", page_front_matter("item-details"))
    site = Jekyll::Site.new(Jekyll.configuration("source" => @source, "destination" => @destination))
    site.reset
    site.read
    warnings = StringIO.new
    original_logger = Jekyll.logger.writer
    Jekyll.logger = Logger.new(warnings)
    Jekyll::WikiDetailsLoader.new.generate(site)
    assert_includes warnings.string, "mod/wiki/_shared/item-details.md"
    assert_includes warnings.string, "mod/wiki/1.2/item-details.md"
  ensure
    Jekyll.logger = original_logger if original_logger
  end

  private

  def write(path, content)
    absolute = File.join(@source, path)
    FileUtils.mkdir_p(File.dirname(absolute))
    File.write(absolute, content)
  end

  def page_front_matter(name, extra = "")
    "---\nlayout: minecraft-mod/wiki/#{name}\nminecraft_version: '1.2'\n#{extra}---\n"
  end

  def build
    site = Jekyll::Site.new(Jekyll.configuration("source" => @source, "destination" => @destination, "quiet" => true))
    site.process
  end

  def output_for(version, name)
    File.read(File.join(@destination, "mod/wiki/#{version}/#{name}.html"))
  end
end
