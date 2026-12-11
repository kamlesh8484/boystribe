import { supabase } from './supabase';

export type StudentDirectoryItem = {
  display_name: string;
  member_code: string;
  city: string;
};

export async function getStudentDirectory() {
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }

  const { data, error } = await supabase
    .from('student_directory')
    .select('display_name, member_code, city')
    .order('display_name', { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []) as StudentDirectoryItem[];
}
