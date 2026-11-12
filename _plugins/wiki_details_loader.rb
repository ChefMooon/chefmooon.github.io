# frozen_string_literal: true

module Jekyll
  # Supplies shared details content to otherwise empty versioned pages.
  class WikiDetailsLoader < Generator
    safe true
    priority :low

    LAYOUT_FILES = {
      "minecraft-mod/wiki/item-details" => "item-details.md",
      "minecraft-mod/wiki/block-details" => "block-details.md"
    }.freeze

    def generate(site)
      site.pages.each do |page|
        filename = LAYOUT_FILES[page.data["layout"]]
        next unless filename
        next unless page.content.to_s.strip.empty?
        next if page.data["wiki_details_shared"] == false

        shared_dir = File.join(File.dirname(File.dirname(page.path)), "_shared")
        shared_path = File.join(site.source, shared_dir, filename)
        unless File.file?(shared_path)
          Jekyll.logger.warn("WikiDetailsLoader:", "Missing shared details #{File.join(shared_dir, filename)} for #{page.path}")
          next
        end

        shared = Jekyll::Page.new(site, site.source, shared_dir, filename)
        page.content = shared.content
        if !page.data.key?("quick_links") && shared.data.key?("quick_links")
          page.data["quick_links"] = shared.data["quick_links"]
        end
      end
    end
  end
end
