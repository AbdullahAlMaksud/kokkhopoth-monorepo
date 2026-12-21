"use client";
import { Users, UserRoundPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type Person, roleNames } from "@/lib/roles";
import { useSecureForm } from "./fields";
import styles from "./security.module.css";

function MemberForm({ person }: { person?: Person }) {
  const router = useRouter();
  const form = useSecureForm();
  return (
    <form
      method="post"
      className={styles.member}
      onSubmit={(event) => {
        const action = person ? "role" : "add";
        form.submit(event, action, person ? { id: person.id } : {}, () =>
          router.refresh(),
        );
      }}
    >
      {!person && (
        <>
          <label>
            নাম
            <Input name="name" required maxLength={80} autoComplete="off" />
          </label>
          <label>
            ইমেইল
            <Input
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="off"
            />
          </label>
        </>
      )}
      <label>
        রোল
        <select
          key={person?.role}
          name="role"
          defaultValue={person?.role ?? "viewer"}
        >
          <option value="viewer">{roleNames.viewer}</option>
          <option value="editor">{roleNames.editor}</option>
          {person && <option value="disabled">অ্যাকাউন্ট বন্ধ করুন</option>}
        </select>
      </label>
      <Button disabled={form.busy} type="submit">
        {person ? "রোল সেভ করুন" : "সদস্য যোগ করুন"}
      </Button>
      {form.error && <p role="alert">{form.error}</p>}
      {form.result && <p role="status">রোল সেভ হয়েছে।</p>}
    </form>
  );
}
export function TeamForms({ people }: { people: Person[] }) {
  return (
    <div className={styles.grid}>
      <section className={styles.card}>
        <h3>
          <UserRoundPlus />
          সদস্য যোগ করুন
        </h3>
        <p>
          সম্পাদক কনটেন্ট ও স্টুডিও পরিচালনা করতে পারবেন। পর্যবেক্ষক শুধু ভিউ হিসাব ও
          নিজের অ্যাকাউন্ট দেখতে পারবেন।
        </p>
        <small>
          প্রথমে Supabase Auth থেকে সদস্যকে আমন্ত্রণ জানান। তারপর একই ইমেইল দিয়ে
          এখানে রোল দিন।
        </small>
        <MemberForm />
      </section>
      <section className={styles.card}>
        <h3>
          <Users />
          সদস্য · {people.length.toLocaleString("bn-BD")}
        </h3>
        {people.length === 0 && <p>এখনও কোনো সদস্য যোগ করা হয়নি।</p>}
        {people.map((p) => (
          <details key={p.id}>
            <summary>
              <strong>{p.name}</strong> · {roleNames[p.role]}
              <small>{p.email}</small>
            </summary>
            <MemberForm person={p} />
          </details>
        ))}
      </section>
    </div>
  );
}
