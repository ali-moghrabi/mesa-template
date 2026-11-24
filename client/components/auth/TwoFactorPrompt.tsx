"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { KeyRound, ShieldCheck, Smartphone } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useSessionUser } from "@/hooks/use-session-user";
import { dismissTwoFactorPrompt } from "@/lib/actions/account.actions";

const GUIDE_HREF = "/account?twofa=guide#two-step";
let answeredBy: string | null = null;

export function TwoFactorPrompt({ brandName }: { brandName: string }) {
  const { user } = useSessionUser();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const due =
    !!user?.twoFactorPrompt &&
    !user.mfaEnabled &&
    answeredBy !== user._id &&
    !pathname.startsWith("/account");

  useEffect(() => {
    if (!due) return;
    const timer = setTimeout(() => setOpen(true), 700);
    return () => clearTimeout(timer);
  }, [due]);

  const answer = (setUp: boolean) => {
    answeredBy = user?._id ?? null;
    startTransition(async () => {
      await dismissTwoFactorPrompt().catch(() => undefined);
      setOpen(false);
      if (setUp) router.push(GUIDE_HREF);
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !pending) answer(false);
      }}
    >
      <DialogContent className="gap-0 overflow-hidden rounded-2xl! p-0! sm:max-w-md!">
        <div className="flex flex-col items-center px-6 pt-8 pb-6 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-primary/12 text-primary">
            <ShieldCheck className="size-7" />
          </span>
          <span className="mt-4 rounded-full bg-emerald-500/12 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Recommended
          </span>
          <DialogTitle className="mt-3 text-xl font-semibold tracking-tight">
            Make your account fully secure
          </DialogTitle>
          <DialogDescription className="mt-2 text-[15px] text-pretty text-foreground/65">
            Turn on two-step sign-in for your {brandName} account. Even if
            someone learns your password, they can&apos;t get in without your
            phone.
          </DialogDescription>
        </div>

        <ul className="mx-6 grid gap-3 rounded-xl border border-foreground/10 bg-foreground/2.5 p-4 text-sm">
          <li className="flex gap-3">
            <Smartphone className="mt-0.5 size-4.5 shrink-0 text-primary" />
            <span className="text-pretty text-foreground/75">
              Uses a free authenticator app, like Google Authenticator or
              Microsoft Authenticator.
            </span>
          </li>
          <li className="flex gap-3">
            <KeyRound className="mt-0.5 size-4.5 shrink-0 text-primary" />
            <span className="text-pretty text-foreground/75">
              Takes about a minute. We&apos;ll show you each step in your
              account settings.
            </span>
          </li>
        </ul>

        <div className="flex flex-col-reverse gap-2.5 px-6 pt-5 pb-6 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            disabled={pending}
            onClick={() => answer(false)}
          >
            Not now
          </Button>
          <Button
            type="button"
            disabled={pending}
            onClick={() => answer(true)}
            className="text-white"
          >
            <ShieldCheck className="size-4" /> Set it up
          </Button>
        </div>

        <p className="border-t border-foreground/10 bg-foreground/2.5 px-6 py-3 text-center text-xs text-foreground/55">
          Optional. You can turn it on any time in your account settings.
        </p>
      </DialogContent>
    </Dialog>
  );
}
