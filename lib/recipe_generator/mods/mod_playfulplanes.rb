module Jekyll
  class RecipeGenerator
    module Mods
      # Handles playful_planes:* recipe types: potion_shaped
      module PlayfulPlanes
        private

        def normalize_potion_shaped(recipe_key, recipe_data)
          {
            'filename'        => recipe_key,
            'load_conditions' => normalize_load_conditions(recipe_data),
            'type'            => recipe_data['type'],
            'category'        => recipe_data['category'] || 'misc',
            'pattern'         => pattern_to_coordinates(recipe_data['pattern']),
            'input'           => recipe_data['key'].map { |grid_key, value| normalize_input_with_pattern(value, grid_key, recipe_data['pattern']) },
            'output'          => normalize_output(recipe_data['result'])
          }
        end
      end
    end
  end
end

# Register Playful Planes recipe types
Jekyll::RecipeGenerator::SchemaRegistry.register(
  'playful_planes:potion_shaped',
  schema: {
    required_fields: ['pattern', 'key', 'result'],
    field_types: { 'pattern' => [Array], 'key' => [Hash], 'result' => [Hash, String] }
  },
  normalize_method: :normalize_potion_shaped
)
