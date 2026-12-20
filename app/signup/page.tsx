"use client";
import { signIn, useSession } from "next-auth/react";
import React, { useEffect, useRef, useState } from "react";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";
import { HiCheck } from "react-icons/hi2";
import { useNextThemes } from "@/hooks/use-theme-toggle";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Gender } from "@/lib/data/types";
import { appToaster } from "@/components/apptoaster";

const Register = () => {
  const [email, setEmail] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [gender, setGender] = useState<Gender | null>(null);
  const [secPassword, setSecpassword] = useState<string>("");
  const [eye, setEye] = useState<boolean>(true);
  const [eyeSec, setEyeSec] = useState<boolean>(true);
  const [usernameErr, setuserNameRrr] = useState<string>("");
  const [passErr, setPassRrr] = useState<string>("");
  const [error, setErrorMsg] = useState<string>("");
  const [visual, setVisual] = useState<boolean>(false);
  const refBut = useRef<HTMLButtonElement | null>(null);

  const { theme } = useNextThemes();

  const router = useRouter();
  const { show } = appToaster();
  const { data } = useSession();
  const user = data?.user;

  useEffect(() => {
    const pushFront = () => {
      if (user) {
        router.push("/account");
      }
    };
    pushFront();
  }, []);

  const strainPass = () => {
    if (!password) {
      setPassRrr("Password field cannot be empty!");
      return;
    }
    if (password !== secPassword) {
      setPassRrr("Passwords do not match!");
      return;
    }
    if (password.length < 8) {
      setPassRrr("Password must be 8 characters");
      return;
    }

    if (!/^(?=.*[a-z]+)(?=.*[A-Z]+)(?=.*\d{1}).*$/g.test(password)) {
      setPassRrr(
        "Password must have at least one uppercase, one lowercase and one digit or number",
      );
      return;
    }

    return true;
  };

  const strainName = () => {
    if (!username) {
      setuserNameRrr("Username field cannot be empty!");
      return;
    }

    if (username.length < 2) {
      setuserNameRrr("Username must be more than one character");
      return;
    }
    if (!/^(?!-)[a-zA-Z0-9]*-*_*[a-zA-Z0-9]*(?<!-)$/g.test(username)) {
      setuserNameRrr(
        "Username may only contain alphanumeric characters or single hyphen, and cannot begin or end with a hyphen",
      );
      return;
    }
    return true;
  };

  useEffect(() => {
    const clearError = () => {
      if (username.length > 1 && username.length < 3) setuserNameRrr("");
      if (password.length > 1 && password.length < 3) setPassRrr("");
    };
    clearError();
  }, [username, password]);

  useEffect(() => {
    const closeOnOutsidePoint = (e: PointerEvent) => {
      const el = refBut.current;
      if (el && !el.contains(e.target as Node)) setVisual(false);
    };
    const controller = new AbortController();
    const { signal } = controller;

    if (typeof document !== "undefined") {
      document.addEventListener("pointerdown", closeOnOutsidePoint, { signal });
    }

    return () => controller.abort();
  }, []);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (strainPass() && strainName()) {
      const res = await signIn("regcred", {
        email,
        password,
        username,
        name,
        gender,
        redirect: false,
      });
      if (res?.error) {
        setErrorMsg("Username or Email is already in use!");
      } else if (res?.ok) {
        show(`Hello ${username}`, "success");
        router.push("/");
      }
    }
  };

  const dynamicBg = `${theme === "light" ? "bg-gray-300" : "bg-[#323232]"}`;

  return (
    <div className="flex flex-col min-h-full w-auto items-center mt-10 mb-8">
      <div className="self-center text-red-500 text-sm">{error}</div>
      <form
        className="flex flex-col space-y-3 max-sm:w-auto max-md:w-[80%] w-1/2 max-sm:p-4"
        onSubmit={(e) => handleSubmit(e)}
      >
        <div className="flex flex-col">
          <label className="text-sm my-2 font-mont">Email</label>
          <input
            className={`text-[17px] font-rob h-10 px-3 ${dynamicBg} focus:shadow-sm focus:shadow-blue-600 outline-none transition-shadow duration-200 rounded-lg`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
          />
        </div>
        <div className="flex flex-col">
          <label className="text-sm my-2 font-mont">Username</label>
          <input
            className={`text-[17px] font-rob h-10 px-3 ${dynamicBg} transition-shadow duration-200 outline-none rounded-lg focus:shadow-sm focus:shadow-blue-600`}
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value.trim())}
            placeholder="Username"
            required
          />
          <div
            className={`font-mont text-[11px] mt-2 ${theme === "light" ? "text-zinc-600" : "text-zinc-400"}`}
          >
            Username may only contain alphanumeric characters or single hyphen,
            and cannot begin or end with a hyphen.
          </div>
          <div
            className={`${usernameErr ? "animate-in slide-in-from-top-70" : "animate-out slide-out-to-top-20"} h-fit mt-2 transition-all duration-200 text-[12px] text-red-700 font-mont`}
          >
            {usernameErr}
          </div>
        </div>
        <div className="flex flex-col">
          <label className="text-sm my-2 font-mont">Full Name</label>
          <input
            className={`text-[17px] font-rob h-10 px-3 ${dynamicBg} transition-shadow duration-200 outline-none rounded-lg focus:shadow-sm focus:shadow-blue-600`}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            required
          />
        </div>
        <div className="flex flex-col">
          <label className="text-sm my-2 font-mont">Gender</label>
          <button
            ref={refBut}
            className={`flex items-center justify-between relative w-full gap-1.5 hover:cursor-pointer h-10 px-3 ${dynamicBg} transition-shadow duration-200 outline-none rounded-t-lg ${visual ? "rounded-b-none focus:shadow-none" : "rounded-b-lg focus:shadow-sm"} focus:shadow-blue-600`}
            onClick={() => setVisual((s) => !s)}
            type="button"
          >
            {gender ? (
              <span className="font-grotesk text-sm max-sm:text-xs">
                {gender}
              </span>
            ) : (
              <div className="font-grotesk text-sm max-sm:text-xs">
                Select Gender...
              </div>
            )}
            <div
              className={`transition-transform duration-300 ease-in-out ${visual ? "rotate-180" : ""}`}
            >
              <svg
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth={2}
                strokeLinejoin="round"
                fill="none"
                viewBox="0 0 24 24"
                className="w-5 h-5"
              >
                <path d="M19 9 l-7 7 l-7 -7" />
              </svg>
            </div>
            <div
              className={`absolute h-fit w-full rounded-b-2xl origin-top ${dynamicBg} py-2 top-10 left-0 transition-all duration-300 ${visual ? "opacity-100 pointer-events-auto scale-y-100" : "scale-y-0 scale-x-100 pointer-events-none opacity-0"}`}
            >
              <div className="flex flex-col h-full w-full">
                <div
                  className="flex justify-between items-center h-10 hover:bg-blue-500 px-5"
                  onClick={() => setGender("male")}
                >
                  <span className="">Male</span>
                  {gender === "male" && <HiCheck size={24} />}
                </div>
                <div
                  className="flex justify-between items-center h-10 hover:bg-blue-500 px-5"
                  onClick={() => setGender("female")}
                >
                  <span className="">Female</span>
                  {gender === "female" && <HiCheck size={24} />}
                </div>
                <div
                  className="flex justify-between items-center h-10 hover:bg-blue-500 px-5"
                  onClick={() => setGender("other")}
                >
                  <span className="">Other</span>
                  {gender === "other" && <HiCheck size={24} />}
                </div>
                <div
                  className="flex justify-between items-center h-10 rounded-b-lg hover:bg-blue-500 px-5"
                  onClick={() => setGender("prefer_not_to_say")}
                >
                  <span className="">Prefer not to say</span>
                  {gender === "prefer_not_to_say" && <HiCheck size={24} />}
                </div>
              </div>
            </div>
          </button>
        </div>
        <div className="flex flex-col group">
          <label className="text-sm my-2 font-mont">Password</label>
          <div
            className={`flex flex-row justify-between items-center ${dynamicBg} transition-shadow duration-200 outline-none rounded-lg group-focus-within:shadow-sm group-focus-within:shadow-blue-600`}
          >
            <input
              className="text-[17px] font-rob h-10 px-3 border-none outline-none flex-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              type={`${eye ? "password" : "text"}`}
            />
            <div
              onClick={() => setEye((e) => !e)}
              className="mx-5 h-full cursor-pointer"
            >
              {eye ? <FaRegEye size={20} /> : <FaRegEyeSlash size={22} />}
            </div>
          </div>
          <div
            className={`font-mont text-[11px] mt-2 ${theme === "light" ? "text-zinc-600" : "text-zinc-400"}`}
          >
            Password should be at least 8 characters including one uppercase and
            lowercase letter and a number.
          </div>
          <div
            className={`${passErr ? "animate-in slide-in-from-top-70 opacity-100" : "animate-out slide-out-to-top-70"} h-5 mt-2 transition-all duration-200 text-[12px] text-red-700 font-mont`}
          >
            {passErr}
          </div>
        </div>
        <div className="flex flex-col group">
          <label className="text-sm my-2 font-mont">
            Confirmation Password
          </label>
          <div
            className={`flex flex-row justify-between items-center ${dynamicBg} transition-shadow duration-200 outline-none rounded-lg group-focus-within:shadow-sm group-focus-within:shadow-blue-600`}
          >
            <input
              className="text-[17px] font-rob h-10 px-3 border-none outline-none flex-1"
              value={secPassword}
              onChange={(e) => setSecpassword(e.target.value)}
              placeholder="Secondary Password"
              required
              type={`${eyeSec ? "password" : "text"}`}
            />
            <div
              onClick={() => setEyeSec((e) => !e)}
              className="mx-5 h-full cursor-pointer"
            >
              {eyeSec ? <FaRegEye size={20} /> : <FaRegEyeSlash size={22} />}
            </div>
          </div>
          <div
            className={`font-mont text-[11px] mt-2 ${theme === "light" ? "text-zinc-600" : "text-zinc-400"}`}
          >
            Password should be at least 8 characters including one uppercase and
            lowercase letter and a number.
          </div>
        </div>
        <div className="self-center w-[70%] my-4 h-10 rounded-xl bg-green-600">
          <button
            className="w-full self-center h-full cursor-pointer"
            type="submit"
          >
            Sign me up
          </button>
        </div>
        <div className="flex flex-row items-center justify-end gap-3 w-full h-10">
          <span className="font-mont text-[15px]">{"Have an account ?"}</span>
          <Link
            href={"/login"}
            className="font-rob text-[19px] text-blue-800 cursor-pointer"
          >
            Sign in
          </Link>
        </div>
      </form>
    </div>
  );
};

export default Register;
