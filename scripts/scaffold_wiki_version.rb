#!/usr/bin/env ruby
# frozen_string_literal: true

require 'yaml'
require 'json'
require 'optparse'
require 'fileutils'

class WikiVersionScaffold
  FILES = %w[home item-details block-details recipes].freeze
  STANDARD_KEYS = %w[layout title mod_id minecraft_version permalink].freeze

  def initialize(root, out = $stdout)
    @root = File.expand_path(root)
    @out = out
  end

  def run(mod_id, version, from: nil, dry_run: false)
    raise ArgumentError, 'Invalid mod ID' unless mod_id&.match?(/\A[a-z0-9]+(?:[-_][a-z0-9]+)*\z/)
    validate_version(version)
    validate_version(from) if from
    metadata_path = safe_path('_data', 'minecraft_mods.yml')
    mods = YAML.safe_load_file(metadata_path)
    raise ArgumentError, 'Invalid mod metadata' unless mods.is_a?(Array)
    matches = mods.select { |m| m.is_a?(Hash) && normalize(m['id'].to_s) == normalize(mod_id) }
    raise ArgumentError, 'Unknown or ambiguous mod ID' unless matches.length == 1
    mod = matches.first
    id = mod['id'].to_s
    raise ArgumentError, 'Invalid metadata mod ID' unless id.match?(/\A[a-z0-9]+(?:[-_][a-z0-9]+)*\z/)
    if mod['mono_wiki'] || release_mono_wiki?(id)
      raise ArgumentError, 'Cannot scaffold a mono-wiki mod: it uses one version-independent wiki'
    end
    mod_dir = resolve_directory('minecraft-mod', id, required: true)
    data_dir = resolve_directory('_data', id, required: false)
    wiki = safe_path('minecraft-mod', mod_dir, 'wiki')
    raise ArgumentError, 'Wiki directory is missing' unless File.directory?(wiki)
    versions = Dir.children(wiki).select { |v| v.match?(/\A\d+(?:\.\d+)+\z/) && File.directory?(safe_path('minecraft-mod', mod_dir, 'wiki', v)) }
    previous = if from
                 raise ArgumentError, 'Source version does not exist' unless versions.include?(from)
                 from
               else
                 candidates = versions.select { |v| (version_parts(v) <=> version_parts(version)) == -1 }
                 selected = candidates.max_by { |v| version_parts(v) }
                 if selected && candidates.count { |v| version_parts(v) == version_parts(selected) } > 1
                   raise ArgumentError, 'Ambiguous previous numeric version; specify --from'
                 end
                 selected
               end
    raise ArgumentError, 'No previous numeric wiki version found; specify --from' unless previous
    raise ArgumentError, 'Source and target versions must differ' if previous == version
    source = safe_path('minecraft-mod', mod_dir, 'wiki', previous)
    target = safe_path('minecraft-mod', mod_dir, 'wiki', version)
    raise ArgumentError, 'Target is not a directory' if File.exist?(target) && !File.directory?(target)
    paths = FILES.to_h { |name| [name, safe_path('minecraft-mod', mod_dir, 'wiki', version, "#{name}.md")] }
    paths.each_value { |path| raise ArgumentError, "Target is not a regular file: #{path}" if File.exist?(path) && !File.file?(path) }

    @out.puts "Mod: #{id} (directory: #{mod_dir}); source: #{previous}; target: #{version}"
    review_source(source)
    available = mod['wiki_available_minecraft_versions'].to_s.split(',').map(&:strip).reject(&:empty?)
    if available.include?(version)
      @out.puts "Metadata: #{version} already present in wiki_available_minecraft_versions."
    else
      @out.puts "Metadata update required in _data/minecraft_mods.yml for #{id}: wiki_available_minecraft_versions: #{(available + [version]).join(', ')}"
    end
    recipe_path = data_dir && safe_path('_data', data_dir, 'recipes', version.tr('.', '-'))
    recipes = recipe_path && File.directory?(recipe_path) && Dir.glob(File.join(recipe_path, '**', '*.{json,yml,yaml}')).any? { |p| File.file?(p) }
    @out.puts "Recipes: #{recipes ? 'found' : 'missing'} at _data/#{data_dir || id}/recipes/#{version.tr('.', '-')} (review required)."
    paths.each do |name, path|
      if File.exist?(path)
        @out.puts "Keep existing: #{relative(path)}"
      else
        @out.puts "#{dry_run ? 'Would create' : 'Create'}: #{relative(path)}"
      end
    end
    return if dry_run

    FileUtils.mkdir_p(target)
    paths.each do |name, path|
      next if File.exist?(path)
      title = { 'home' => 'Wiki', 'item-details' => 'Item Details', 'block-details' => 'Block Details', 'recipes' => 'Recipes' }.fetch(name)
      content = "---\nlayout: minecraft-mod/wiki/#{name}\n\ntitle: #{JSON.generate("#{title} | #{mod['title']}")}\nmod_id: #{id}\nminecraft_version: #{JSON.generate(version)}\npermalink: /#{id}/wiki/#{version}/#{name}\n---\n"
      File.open(path, File::WRONLY | File::CREAT | File::EXCL, 0o644) { |file| file.write(content) }
    end
  end

  private

  def normalize(value)
    value.delete('-_')
  end

  def release_mono_wiki?(id)
    path = safe_path('_data', 'minecraft_mod_release_info.yml')
    return false unless File.exist?(path)

    entries = YAML.safe_load_file(path)
    raise ArgumentError, 'Invalid release metadata' unless entries.is_a?(Array) && entries.all? { |entry| entry.is_a?(Hash) }

    entries.any? do |entry|
      entry.any? { |name, info| normalize(name.to_s) == normalize(id) && info.is_a?(Hash) && info['mono_wiki'] }
    end
  end

  def validate_version(version)
    raise ArgumentError, 'Invalid version (expected numeric dotted version)' unless version&.match?(/\A\d+(?:\.\d+)+\z/)
  end

  def version_parts(version)
    version.split('.').map(&:to_i)
  end

  def safe_path(*parts)
    path = @root
    parts.each do |part|
      raise ArgumentError, 'Unsafe path component' if part.empty? || part == '.' || part == '..' || part.include?('/') || part.include?('\\')
      path = File.join(path, part)
      raise ArgumentError, "Unsafe symlink: #{path}" if File.symlink?(path)
    end
    path
  end

  def resolve_directory(parent, id, required:)
    root = safe_path(parent)
    matches = Dir.children(root).select { |name| normalize(name) == normalize(id) && File.directory?(safe_path(parent, name)) }
    raise ArgumentError, "Ambiguous #{parent} directory for #{id}" if matches.length > 1
    raise ArgumentError, "Missing #{parent} directory for #{id}" if required && matches.empty?
    matches.first
  end

  def relative(path)
    path.delete_prefix(@root + File::SEPARATOR).tr('\\', '/')
  end

  def review_source(source)
    @out.puts 'Review previous version overrides (not copied):'
    Dir.children(source).sort.each do |filename|
      path = safe_path(*relative(File.join(source, filename)).split('/'))
      next unless File.file?(path)
      unless FILES.map { |name| "#{name}.md" }.include?(filename)
        @out.puts "  Home module or extra file: #{relative(path)}"
        next
      end
      text = File.read(path, encoding: 'UTF-8')
      match = text.match(/\A---\s*\r?\n(.*?)^---\s*\r?\n?/m)
      raise ArgumentError, "Invalid frontmatter: #{relative(path)}" unless match
      data = YAML.safe_load(match[1]) || {}
      raise ArgumentError, "Invalid frontmatter: #{relative(path)}" unless data.is_a?(Hash)
      extra = data.keys.map(&:to_s) - STANDARD_KEYS
      @out.puts "  #{relative(path)}: quick_links" if data.key?('quick_links')
      extra -= ['quick_links']
      @out.puts "  #{relative(path)}: unusual frontmatter #{extra.join(', ')}" unless extra.empty?
      @out.puts "  #{relative(path)}: local body" unless text[match.end(0)..].to_s.strip.empty?
    end
  end
end

if $PROGRAM_NAME == __FILE__
  options = {}
  parser = OptionParser.new do |opts|
    opts.banner = 'Usage: ruby scripts/scaffold_wiki_version.rb MOD_ID VERSION [--from VERSION] [--dry-run]'
    opts.on('--from VERSION') { |value| options[:from] = value }
    opts.on('--dry-run') { options[:dry_run] = true }
  end
  begin
    parser.parse!
    raise ArgumentError, parser.to_s unless ARGV.length == 2
    WikiVersionScaffold.new(File.expand_path('..', __dir__)).run(*ARGV, **options)
  rescue ArgumentError, OptionParser::ParseError, Psych::Exception, SystemCallError => e
    warn "Error: #{e.message}"
    exit 1
  end
end
