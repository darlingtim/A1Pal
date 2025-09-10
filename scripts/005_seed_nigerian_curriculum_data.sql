-- Seed Nigerian Education System Data

-- Insert Educational Levels
INSERT INTO educational_levels (name, description) VALUES
('Nursery', 'Early childhood education (Ages 3-5)'),
('Primary', 'Primary education (Ages 6-11)'),
('Secondary', 'Secondary education (Ages 12-17)');

-- Get level IDs for reference
DO $$
DECLARE
    nursery_id UUID;
    primary_id UUID;
    secondary_id UUID;
BEGIN
    SELECT id INTO nursery_id FROM educational_levels WHERE name = 'Nursery';
    SELECT id INTO primary_id FROM educational_levels WHERE name = 'Primary';
    SELECT id INTO secondary_id FROM educational_levels WHERE name = 'Secondary';

    -- Insert Classes
    -- Nursery Classes
    INSERT INTO classes (level_id, name, code) VALUES
    (nursery_id, 'Nursery 1', 'N1'),
    (nursery_id, 'Nursery 2', 'N2');

    -- Primary Classes
    INSERT INTO classes (level_id, name, code) VALUES
    (primary_id, 'Primary 1', 'P1'),
    (primary_id, 'Primary 2', 'P2'),
    (primary_id, 'Primary 3', 'P3'),
    (primary_id, 'Primary 4', 'P4'),
    (primary_id, 'Primary 5', 'P5'),
    (primary_id, 'Primary 6', 'P6');

    -- Secondary Classes
    INSERT INTO classes (level_id, name, code) VALUES
    (secondary_id, 'JSS 1', 'JSS1'),
    (secondary_id, 'JSS 2', 'JSS2'),
    (secondary_id, 'JSS 3', 'JSS3'),
    (secondary_id, 'SSS 1', 'SSS1'),
    (secondary_id, 'SSS 2', 'SSS2'),
    (secondary_id, 'SSS 3', 'SSS3');
END $$;

-- Insert Core Subjects
INSERT INTO subjects (name, code, description) VALUES
-- Core Subjects (All Levels)
('English Language', 'ENG', 'Language and communication skills'),
('Mathematics', 'MATH', 'Numerical and problem-solving skills'),

-- Nursery/Primary Subjects
('Basic Science', 'BSC', 'Introduction to scientific concepts'),
('Social Studies', 'SOC', 'Understanding society and environment'),
('Creative Arts', 'ART', 'Drawing, painting, and creative expression'),
('Physical Education', 'PE', 'Physical fitness and sports'),
('Moral Instruction', 'MI', 'Character and moral development'),
('Computer Studies', 'CS', 'Basic computer literacy'),

-- Secondary Subjects - Sciences
('Biology', 'BIO', 'Study of living organisms'),
('Chemistry', 'CHEM', 'Study of matter and chemical reactions'),
('Physics', 'PHY', 'Study of matter, energy, and motion'),
('Further Mathematics', 'FMATH', 'Advanced mathematical concepts'),

-- Secondary Subjects - Arts/Commercial
('Literature in English', 'LIT', 'Study of literary works'),
('Government', 'GOV', 'Political science and governance'),
('Economics', 'ECON', 'Economic principles and systems'),
('Geography', 'GEO', 'Physical and human geography'),
('History', 'HIST', 'Historical events and civilizations'),
('Christian Religious Studies', 'CRS', 'Christian religious education'),
('Islamic Religious Studies', 'IRS', 'Islamic religious education'),
('Civic Education', 'CIVIC', 'Citizenship and civic responsibilities'),

-- Languages
('French', 'FRENCH', 'French language'),
('Hausa', 'HAUSA', 'Hausa language'),
('Igbo', 'IGBO', 'Igbo language'),
('Yoruba', 'YORUBA', 'Yoruba language'),

-- Technical Subjects
('Agricultural Science', 'AGRIC', 'Agricultural practices and science'),
('Home Economics', 'HE', 'Home management and nutrition'),
('Technical Drawing', 'TD', 'Engineering and technical drawing'),
('Wood Work', 'WW', 'Woodworking and carpentry'),
('Metal Work', 'MW', 'Metalworking and fabrication'),
('Auto Mechanics', 'AM', 'Automotive repair and maintenance'),
('Electrical Installation', 'EI', 'Electrical systems and installation'),
('Building Construction', 'BC', 'Construction and building techniques'),
('Data Processing', 'DP', 'Computer programming and data management'),
('Office Practice', 'OP', 'Office administration and management'),
('Commerce', 'COM', 'Business and commercial practices'),
('Accounting', 'ACC', 'Financial accounting principles'),
('Marketing', 'MKT', 'Marketing principles and practices'),
('Store Management', 'SM', 'Inventory and store management');

-- Insert Examination Bodies
INSERT INTO exam_bodies (name, full_name, description, website_url) VALUES
('WAEC', 'West African Examinations Council', 'Conducts WASSCE and other West African examinations', 'https://www.waec.org.ng'),
('NECO', 'National Examinations Council', 'Conducts SSCE and other national examinations', 'https://www.neco.gov.ng'),
('JAMB', 'Joint Admissions and Matriculation Board', 'Conducts UTME for university admissions', 'https://www.jamb.gov.ng'),
('NERDC', 'Nigerian Educational Research and Development Council', 'Conducts Common Entrance examinations', 'https://www.nerdc.gov.ng');

-- Insert Major Examinations
DO $$
DECLARE
    waec_id UUID;
    neco_id UUID;
    jamb_id UUID;
    nerdc_id UUID;
    sss3_id UUID;
    p6_id UUID;
BEGIN
    SELECT id INTO waec_id FROM exam_bodies WHERE name = 'WAEC';
    SELECT id INTO neco_id FROM exam_bodies WHERE name = 'NECO';
    SELECT id INTO jamb_id FROM exam_bodies WHERE name = 'JAMB';
    SELECT id INTO nerdc_id FROM exam_bodies WHERE name = 'NERDC';
    SELECT id INTO sss3_id FROM classes WHERE code = 'SSS3';
    SELECT id INTO p6_id FROM classes WHERE code = 'P6';

    INSERT INTO examinations (exam_body_id, name, full_name, target_classes, duration_minutes, passing_score, max_score) VALUES
    (waec_id, 'WASSCE', 'West African Senior School Certificate Examination', ARRAY[sss3_id], 180, 50, 100),
    (neco_id, 'SSCE', 'Senior School Certificate Examination', ARRAY[sss3_id], 180, 50, 100),
    (jamb_id, 'UTME', 'Unified Tertiary Matriculation Examination', ARRAY[sss3_id], 180, 180, 400),
    (nerdc_id, 'Common Entrance', 'Federal Unity Schools Common Entrance Examination', ARRAY[p6_id], 120, 60, 100);
END $$;
