"use client";
import { signIn, useSession } from "next-auth/react";
import React, { useEffect, useState } from "react";
import { FaRegEye } from "react-icons/fa6";
import { useNextThemes } from "@/hooks/use-theme-toggle";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { appToaster } from "@/components/apptoaster";
import { SlGameController } from "react-icons/sl";
import { RxEyeClosed } from "react-icons/rx";

const Login = () => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [eye, setEye] = useState<boolean>(true);
  const [errorMessage, setErrorMsg] = useState<string>("");

  const { theme } = useNextThemes();
  const { data } = useSession();
  const user = data?.user;
  const router = useRouter();
  const { show } = appToaster();

  useEffect(() => {
    const pushFront = () => {
      if (user) {
        router.push("/account");
      }
    };
    pushFront();
  }, []);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();

    if(!email || !password){
      setErrorMsg("Email or Password field cannot be empty!")
      return;
    }

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setErrorMsg("Email or Password is incorrect!");
    } else {
      show(`Welcome back ${email}`, "success");
      router.replace("/");
    }
  };

  const dynamicBg = `${theme === "light" ? "bg-gray-300" : "bg-[#323232]"}`;

  return (
    <div className="flex flex-col min-h-screen w-auto items-center mt-10 max-sm:mx-2">
      <div className="flex items-start gap-2 h-fit mb-7">
        <span className="max-sm:text-2xl text-3xl font-fr-trad text-transparent bg-clip-text bg-origin-content bg-linear-to-r from-red-600 to-blue-600 via-green-500 pt-3 select-none">
          Keakstein
        </span>
        <SlGameController size={30} className="text-blue-700 pt-3 h-fit" />
      </div>
      <form
        className="flex flex-col space-y-2 max-sm:w-full max-lg:p-4 max-lg:border max-lg:border-zinc-500 max-lg:rounded-2xl max-lg:w-[80%] lg:w-1/2 xl:w-1/3"
        onSubmit={handleSubmit}
      >
        <div className="flex flex-col">
          <label className="text-sm my-2 font-mont">
            Username or email address
          </label>
          <input
            className={`text-[17px] font-rob h-10 px-3 ${dynamicBg} transition-shadow duration-200 outline-none rounded-lg focus:shadow-sm focus:shadow-blue-600`}
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Username | Email"
          />
        </div>
        <div className="flex flex-col group">
          <label className="text-sm my-2 font-mont">Password</label>
          <div
            className={`flex flex-row pr-5 justify-between items-center ${dynamicBg} transition-shadow duration-200 outline-none rounded-lg group-focus-within:shadow-sm group-focus-within:shadow-blue-600`}
          >
            <input
              className="text-[17px] font-rob h-10 pl-3 mr-4 border-none outline-none flex-1"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              type={`${eye ? "password" : "text"}`}
            />
            <div
              onClick={() => setEye((e) => !e)}
              className="h-full cursor-pointer"
            >
              {eye ? <FaRegEye size={20} /> : <RxEyeClosed size={22} />}
            </div>
          </div>
        </div>
        <div
          className={`${errorMessage ? "translate-y-0 opacity-100" : "-translate-y-5 opacity-0"} h-5 mt-2 transition-all duration-200 text-[12px] text-center text-red-700 font-mont`}
        >
          {errorMessage}
        </div>
        <div className="self-center w-[70%] mb-4 mt-2 h-10 rounded-3xl bg-green-600 cursor-pointer hover:shadow-sm dark:hover:shadow-zinc-400 active:shadow-none hover:shadow-black transition-shadow duration-200">
          <button className="w-full self-center pretty-focus h-full hover:cursor-pointer" type="submit">
            Sign in
          </button>
        </div>
        <div className="flex flex-row items-center justify-center sm:justify-start gap-3 max-sm:gap-1 w-full h-10">
          <span className="font-mont text-[15px]">
            {"Don't have an account?"}
          </span>
          <Link
            href={"/signup"}
            className="font-rob text-[19px] text-blue-800 cursor-pointer pretty-focus"
          >
            Create One
          </Link>
        </div>
      </form>
    </div>
  );
};

export default Login;