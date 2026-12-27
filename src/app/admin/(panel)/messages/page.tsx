import { MessageRow } from "@/components/admin/MessageRow";
import { requireAdmin } from "@/server/auth";
import { allMessages } from "@/server/shop";

export const metadata = { title: "Messages" };

export default async function Messages() {
  await requireAdmin();
  const list = await allMessages();
  return (
    <>
      <header className="page-head"><h1>Messages</h1></header>
      <section className="box">{list.length ? <ul className="message-list">{list.map((m) => <MessageRow key={m.id} m={m} />)}</ul> : <p className="quiet">No messages yet. They come from the form on the Contact page.</p>}</section>
    </>
  );
}
