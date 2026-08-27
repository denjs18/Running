-- Exercices de départ. `on conflict do nothing` : rejouable sans doublon,
-- et ne réécrit pas un exercice que tu aurais personnalisé.
insert into exercises (name, category, kind, supports_weight, emoji, sort_order) values
  ('Équilibre (handstand)',      'equilibre', 'hold',     false, '🤸', 10),
  ('Équilibre au mur',           'equilibre', 'hold',     false, '🧱', 11),
  ('Pompes en équilibre',        'equilibre', 'reps',     false, '🙃', 12),
  ('Pompes',                     'push',      'reps',     true,  '💪', 20),
  ('Pompes diamant',             'push',      'reps',     true,  '💠', 21),
  ('Pompes archer',              'push',      'reps',     false, '🏹', 22),
  ('Dips',                       'push',      'reps',     true,  '🔻', 23),
  ('Pike push-ups',              'push',      'reps',     false, '📐', 24),
  ('Tractions',                  'pull',      'reps',     true,  '🧗', 30),
  ('Tractions supination',       'pull',      'reps',     true,  '🔄', 31),
  ('Rowing australien',          'pull',      'reps',     false, '🚣', 32),
  ('Abdos (crunchs)',            'core',      'reps',     false, '🔥', 40),
  ('Relevés de jambes',          'core',      'reps',     false, '🦵', 41),
  ('Gainage (planche)',          'core',      'hold',     false, '📏', 42),
  ('L-sit',                      'core',      'hold',     false, '🪑', 43),
  ('Squats',                     'jambes',    'reps',     true,  '🦿', 50),
  ('Fentes',                     'jambes',    'reps',     true,  '🚶', 51),
  ('Pistol squat',               'jambes',    'reps',     false, '🎯', 52),
  ('Course à pied',              'cardio',    'distance', false, '🏃', 60)
on conflict (name) do nothing;
