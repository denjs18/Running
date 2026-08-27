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

-- Habitudes de départ. Tout est renommable et supprimable depuis l'app :
-- les noms de projets notamment sont à adapter.
--
-- Contrairement aux exercices, on ne pose ces lignes que si la table est
-- vide : sinon rejouer ce fichier ferait réapparaître « Projet 1 » chez
-- quelqu'un qui l'a renommé, ou ressusciterait une habitude supprimée.
insert into habits (name, kind, group_name, emoji, sort_order)
select * from (values
  ('Sport',            'good',  'Santé',      '🏋️', 10),
  ('Prière',           'good',  'Foi',        '🙏', 20),
  ('Projet 1',         'good',  'Projets',    '🎯', 30),
  ('Projet 2',         'good',  'Projets',    '🎯', 31),
  ('Projet 3',         'good',  'Projets',    '🎯', 32),
  ('Sucres',           'avoid', 'Santé',      '🍬', 40),
  ('Procrastination',  'avoid', 'Travail',    '⏳', 50),
  ('Masturbation',     'avoid', 'Discipline', '🔒', 60)
) as v(name, kind, group_name, emoji, sort_order)
where not exists (select 1 from habits);

-- « Sport » se coche tout seul quand une séance est saisie. Réservé aux
-- habitudes jamais renseignées, pour ne pas réarmer un réglage désactivé.
update habits set auto_from_session = true
where name = 'Sport'
  and auto_from_session = false
  and not exists (select 1 from habit_logs l where l.habit_id = habits.id);

insert into goals (key, target) values
  ('sessions_per_week', 4),
  ('km_per_week',      10),
  ('reps_per_week',   300),
  ('hold_min_per_week', 10)
on conflict (key) do nothing;
