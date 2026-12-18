-- Hand-reviewed per docs/specs/mocktails-virgin-orders.md. Ingredients not
-- listed stay alcoholic (the safe default).
--
-- Rows are matched by name because ids differ between databases. A listed
-- name that doesn't exist aborts the migration instead of being skipped,
-- unless the table is empty (fresh database: seeds run after migrations and
-- set these fields themselves).

DO $$
DECLARE
  non_alcoholic text[] := ARRAY[
    -- mixer
    'apple juice', 'butterfly pea flower concentrate', 'cherry nectar', 'coke',
    'cranberry juice', 'egg white', 'espresso', 'ginger ale', 'ginger beer',
    'grapefruit juice', 'heavy cream', 'lemonade', 'lemon-lime soda', 'milk',
    'orange juice', 'passion fruit juice', 'pineapple juice', 'sparkling water',
    'tomato juice', 'tonic water', 'water',
    -- fruit
    'apple', 'apricot puree', 'cherry', 'cucumber', 'grapefruit', 'lemon',
    'lemon juice', 'lime', 'lime juice', 'lychee', 'orange', 'passion fruit',
    'pineapple', 'raspberry',
    -- syrup
    'agave syrup', 'coconut', 'condensed milk', 'grenadine', 'honey',
    'honey syrup', 'lychee syrup', 'passion fruit syrup', 'raspberry syrup',
    'simple syrup', 'tabasco sauce', 'thyme syrup', 'vanilla syrup',
    'worcestershire sauce',
    -- bitter
    'celery salt', 'chili salt', 'coffee beans', 'ground ginger', 'nutmeg',
    'pepper', 'salt',
    -- sweetener, herb
    'sugar', 'mint', 'rosemary', 'thyme'
  ];

  -- drink name -> virginNote (null: leaving the alcohol out is enough)
  virgin jsonb := $json${
    "Apricot Mule": null,
    "Bloody Mary": null,
    "Cuba Libre": null,
    "Dark 'n' Stormy": null,
    "Irish Coffee": null,
    "Mezcal Mule": null,
    "Mohito": null,
    "Planters Punch": null,
    "Poisoned Apple": null,
    "Rum Runner": null,
    "Sea Breeze": null,
    "Tom Collins": null,
    "Bamboo": "Add 30 ml orange juice and 30 ml pineapple juice.",
    "Bougie Paloma": "Add 30 ml grapefruit juice.",
    "Hugo": "Top up with 100 ml extra sparkling water.",
    "Paloma": "Add 60 ml grapefruit juice.",
    "Pina Colada": "Add 60 ml pineapple juice.",
    "Pornstar Martini": "Add 50 ml passion fruit juice. Serve with a shot of sparkling water instead of prosecco.",
    "Royal Bermuda Yacht Club": "Add 45 ml pineapple juice.",
    "Rum Punch": "Add 120 ml orange juice and 120 ml pineapple juice.",
    "Witching Hour": "Add 20 ml lemon juice and 15 ml simple syrup."
  }$json$;

  missing text[];
BEGIN
  IF EXISTS (SELECT 1 FROM "Ingredient") THEN
    SELECT array_agg(n) INTO missing
    FROM unnest(non_alcoholic) AS n
    WHERE NOT EXISTS (SELECT 1 FROM "Ingredient" i WHERE i.name = n);

    IF missing IS NOT NULL THEN
      RAISE EXCEPTION 'Unknown ingredients: %', missing;
    END IF;
  END IF;

  IF EXISTS (SELECT 1 FROM "Drink") THEN
    SELECT array_agg(k) INTO missing
    FROM jsonb_object_keys(virgin) AS k
    WHERE NOT EXISTS (SELECT 1 FROM "Drink" d WHERE d.name = k);

    IF missing IS NOT NULL THEN
      RAISE EXCEPTION 'Unknown drinks: %', missing;
    END IF;
  END IF;

  UPDATE "Ingredient"
  SET "isAlcoholic" = false
  WHERE name = ANY (non_alcoholic);

  UPDATE "Drink" d
  SET "isVirginAllowed" = true,
      "virginNote" = v.value #>> '{}'
  FROM jsonb_each(virgin) AS v
  WHERE d.name = v.key;
END $$;
