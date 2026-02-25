import Signin from "@/components/Auth/Signin";
import React, { Suspense } from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In | Silver Lobster",
  description: "Sign in to your Silver Lobster account",
};

const SigninPage = () => {
  return (
    <main>
      <Suspense fallback={<div className="min-h-[40vh] flex items-center justify-center">Loading…</div>}>
        <Signin />
      </Suspense>
    </main>
  );
};

export default SigninPage;
