import { redirect } from 'next/navigation';

/** The tool list lives on the home page — send /tools there on the server. */
export default function ToolsIndexRedirect() {
  redirect('/dashboard#tools');
}
