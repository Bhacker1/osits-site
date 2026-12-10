"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { SimNote } from "../../_kit/SimPay";
import { BrandName, simCode, useAnnounce, useSim, useSimInfo, useToday } from "../../_kit/store";
import type { State, Waiver } from "../state";
import { nextPlaced, sameName } from "./data";

function ageOn(dob: string, today: Date): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  let age = today.getFullYear() - y;
  if (today.getMonth() < mo || (today.getMonth() === mo && today.getDate() < d)) age -= 1;
  return age >= 0 && age < 120 ? age : null;
}

export function WaiverForm() {
  const [data, update] = useSim<State>();
  const { base } = useSimInfo();
  const today = useToday();
  const announce = useAnnounce();
  const uid = useId();
  const doneRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [contact, setContact] = useState("");
  const [phone, setPhone] = useState("");
  const [guardian, setGuardian] = useState("");
  const [agree, setAgree] = useState(false);
  const [signature, setSignature] = useState("");
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState<Waiver | null>(null);

  const age = today ? ageOn(dob, today) : null;
  const minor = age !== null && age < 18;
  const signer = minor ? guardian : name;
  const sigOk = signature.trim() !== "" && sameName(signature, signer) && signer.trim() !== "";
  const sigError = tried && !sigOk;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTried(true);
    if (!sigOk || !agree) return;
    const w: Waiver = {
      id: `w-${simCode()}`,
      name: name.trim(),
      dob,
      emergency: `${contact.trim()}, ${phone.trim()}`,
      ...(minor ? { guardian: guardian.trim() } : {}),
      placed: nextPlaced(data),
      yours: true,
    };
    update((d) => ({ ...d, waivers: [...d.waivers, w] }));
    announce(`The waiver for ${w.name} is on file at the front desk.`);
    setSaved(w);
    requestAnimationFrame(() => doneRef.current?.focus());
  }

  function another() {
    setSaved(null);
    setName("");
    setDob("");
    setGuardian("");
    setAgree(false);
    setSignature("");
    setTried(false);
  }

  if (saved) {
    return (
      <div className="st-done" ref={doneRef} tabIndex={-1}>
        <p className="st-label">Waiver on file</p>
        <h3 className="st-h3">{`Thanks, ${saved.name.split(" ")[0]}. You’re all set.`}</h3>
        <p>
          {`The desk now has a signed waiver for ${saved.name}${saved.guardian ? `, signed by ${saved.guardian}` : ""}. It covers every visit for a year.`}
        </p>
        <div className="st-actions">
          <Link href={`${base}/passes`} className="st-btn" data-variant="primary">
            Buy a pass
          </Link>
          <Link href={`${base}/classes`} className="st-btn">
            Book a class
          </Link>
          <button type="button" className="st-btn st-btn-quiet" onClick={another}>
            Sign for someone else
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="st-form st-waiver" onSubmit={submit} aria-labelledby={`${uid}-h`}>
      <h3 id={`${uid}-h`} className="st-h3">
        Sign the waiver
      </h3>
      <div className="st-release">
        <p>
          <strong>
            Release and assumption of risk, <BrandName />
          </strong>
        </p>
        <ol>
          <li>Bouldering means falling. Falls onto the mats can still sprain, break or bruise.</li>
          <li>I will read the safety board, follow the staff and climb within my ability.</li>
          <li>I accept those risks and will not hold the gym or its staff responsible for injuries that come from them.</li>
          <li>If I am signing for someone under 18, I am their parent or legal guardian.</li>
        </ol>
      </div>
      <div className="st-two">
        <div className="st-field">
          <label htmlFor={`${uid}-n`}>Climber&rsquo;s full name</label>
          <input id={`${uid}-n`} className="st-input" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="st-field">
          <label htmlFor={`${uid}-d`}>Date of birth</label>
          <input id={`${uid}-d`} className="st-input" type="date" required value={dob} onChange={(e) => setDob(e.target.value)} />
        </div>
        <div className="st-field">
          <label htmlFor={`${uid}-c`}>Emergency contact</label>
          <input id={`${uid}-c`} className="st-input" required value={contact} onChange={(e) => setContact(e.target.value)} />
        </div>
        <div className="st-field">
          <label htmlFor={`${uid}-p`}>Their phone</label>
          <input
            id={`${uid}-p`}
            className="st-input"
            type="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
      </div>
      {minor ? (
        <div className="st-field st-minor">
          <label htmlFor={`${uid}-g`}>Parent or guardian&rsquo;s full name</label>
          <input id={`${uid}-g`} className="st-input" required value={guardian} onChange={(e) => setGuardian(e.target.value)} />
          <p className="st-hint">{`The climber is ${age}, so a parent or guardian signs below.`}</p>
        </div>
      ) : null}
      <label className="st-check">
        <input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>I have read the release above and agree to it.</span>
      </label>
      <div className="st-field">
        <label htmlFor={`${uid}-s`}>{minor ? "Parent or guardian: type your full name to sign" : "Type your full name to sign"}</label>
        <input
          id={`${uid}-s`}
          className="st-input st-signature"
          required
          autoComplete="off"
          value={signature}
          aria-invalid={sigError || undefined}
          aria-describedby={sigError ? `${uid}-se` : undefined}
          onChange={(e) => setSignature(e.target.value)}
        />
        {sigError ? (
          <p id={`${uid}-se`} className="st-error">
            {signer.trim() ? `The signature has to match the name above: ${signer.trim()}.` : "Fill in the name above first."}
          </p>
        ) : null}
      </div>
      <button type="submit" className="st-btn" data-variant="primary">
        Sign the waiver
      </button>
      <SimNote />
    </form>
  );
}
