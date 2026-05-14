import { redirect } from 'next/navigation'

export default function NewTaskPage() {
  // Redirect to tasks page - the create dialog will be available there
  redirect('/tasks')
}
