-- Open Source Projects Table for Supabase

CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    github_link TEXT NOT NULL,
    live_preview_link TEXT,
    tech_stack TEXT[] DEFAULT '{}',
    author_name TEXT NOT NULL,
    project_type TEXT DEFAULT 'web',
    likes INTEGER DEFAULT 0,
    views INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_projects_tech_stack ON projects USING GIN(tech_stack);
CREATE INDEX IF NOT EXISTS idx_projects_project_type ON projects(project_type);

-- Enable Row Level Security (RLS)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Create policies for public access
CREATE POLICY "Anyone can view projects" ON projects
    FOR SELECT USING (true);

CREATE POLICY "Anyone can create projects" ON projects
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update project stats" ON projects
    FOR UPDATE USING (true);

-- Comments for projects
CREATE TABLE IF NOT EXISTS project_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    author_name TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_comments_project_id ON project_comments(project_id);

ALTER TABLE project_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view project comments" ON project_comments
    FOR SELECT USING (true);

CREATE POLICY "Anyone can create project comments" ON project_comments
    FOR INSERT WITH CHECK (true);
