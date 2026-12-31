"use client";

import { useSession } from "next-auth/react";
import { useNextThemes } from "@/hooks/use-theme-toggle";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CiEdit } from "react-icons/ci";
import { HiCheck } from "react-icons/hi2";
import { MdDelete } from "react-icons/md";
import { GrCloudUpload } from "react-icons/gr";
import { BsFillCalendarDateFill } from "react-icons/bs";
import { appToaster } from "@/components/apptoaster";
import { useDebounce } from "react-use";
import { BsInfoLg } from "react-icons/bs";
import Spinner from "@/components/spinner";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const Account = () => {
  const { data, update, status } = useSession();

  const user = data?.user;
  const [name, setName] = useState<string>("");
  const [gender, setGender] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const refGenBtn = useRef<HTMLButtonElement | null>(null);
  const refAvaDelBtn = useRef<HTMLDivElement | null>(null);
  const refCovDelBtn = useRef<HTMLDivElement | null>(null);
  const profRef = useRef<HTMLInputElement | null>(null);
  const covRef = useRef<HTMLInputElement | null>(null);
  const [photo, setPhoto] = useState<{ name: string; size: string }>({});
  const [coverImage, setCover] = useState<{ name: string; size: string }>({});
  const [popDel, setPopDel] = useState<{
    pop: boolean;
    opt?: "avatar" | "cover";
  }>({});
  const [dialogInfo, setDialogInfo] = useState<string>("");

  const [dialog, setDialog] = useState(false);
  const [btn, setBtn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [debounce, setDebounce] = useState("");
  const [check, setCheck] = useState<{ message: string; success: boolean }>({});
  const [avtDelBtn, setAvtDelBtn] = useState(false);
  const [coverDelBtn, setCovDelBtn] = useState(false);
  const [coverLoad, setCovLoad] = useState(false);
  const [avtLoad, setAvtLoad] = useState(false);

  const [avtErr, seAvtErr] = useState<{ error: string; status: boolean }>({});

  const [coverErr, setCoverErr] = useState<{ error: string; status: boolean }>(
    {},
  );

  const { show } = appToaster();

  const { theme } = useNextThemes();

  useEffect(() => {
    const pushFront = () => {
      if (
        status === "unauthenticated" &&
        !user &&
        typeof document !== "undefined"
      ) {
        window.location.href = "/login";
      }
    };
    pushFront();
  });

  const handleSubmit = async (s: React.SubmitEvent<HTMLFormElement>) => {
    s.preventDefault();

    try {
      setDialog(false);

      if (user && (photo.name || coverImage.name)) {
        if (coverImage.name) setCovLoad(true);
        if (photo.name) setAvtLoad(true);

        const formData = new FormData(s.currentTarget);

        formData.append("gender", gender);
        formData.append("id", user.id);

        const res = await fetch(`${BASE_URL}/api/update/photo`, {
          method: "POST",
          body: formData,
        });

        const updated = await res.json();

        update({ ...updated });

        let id: string = "";

        if (coverImage.name) setCovLoad(false);
        if (photo.name) setAvtLoad(false);

        if (res.ok) {
          if (
            (formData.get("avatar") as File).name &&
            (formData.get("cover") as File).name
          ) {
            show("Avatar and Cover Uploaded", "success");
            return;
          }

          if ((formData.get("cover") as File).name)
            id = show("Cover uploaded", "success");

          if ((formData.get("avatar") as File).name)
            show("Avatar uploaded", "success", id);
        }
      } else {
        const res = await fetch(`${BASE_URL}/api/update/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, username, gender, id: user?.id }),
        });
        const updated = await res.json();
        update({ ...updated });

        if (res.ok) show("Profile updated", "success");
      }
    } catch (error) {
      console.log("Error updating personal information", error);
    }
  };
  

  useEffect(() => {
    const execute = () => {
      if (popDel.opt === "avatar") {
        setDialogInfo(
          "Are you sure you want to delete this profile picture, action cannot be undone?",
        );
        return;
      }

      if (popDel.opt === "cover") {
        setDialogInfo(
          "Are you sure you want to delete this cover image, operation is irreversible?",
        );
        return;
      }
    };
    execute();
  }, [popDel]);

  const deleteCover = async () => {
    try {
      setCovLoad(true);
      setPopDel({ pop: false });

      const res = await fetch(
        `${BASE_URL}/api/image/delete/cover/${user?.id}`,
        {
          method: "DELETE",
        },
      );
      const updated = await res.json();

      update({ ...updated });

      if (res.ok) show("Cover image deleted", "success");

      setCovLoad(false);
    } catch (error) {
      console.log(error);
    }
  };

  const deleteAvatar = async () => {
    try {
      setAvtLoad(true);

      setPopDel({ pop: false });

      const res = await fetch(
        `${BASE_URL}/api/image/delete/avatar/${user?.id}`,
        {
          method: "DELETE",
        },
      );
      const updated = await res.json();

      update({ ...updated });

      if (res.ok) show("Avatar image deleted", "success");

      setAvtLoad(false);
    } catch (error) {
      console.log(error);
    }
  };

  const deleteController = () => {
    if (popDel.opt === "avatar") {
      deleteAvatar();
      return;
    }

    if (popDel.opt === "cover") {
      deleteCover();
      return;
    }
  };

  const fillUp = () => {
    if (user && user.gender && user.username && user.name) {
      setName(user.name);
      setUsername(user.username);
      setGender(user.gender);
    }
  };

  useEffect(() => {
    const hideCoverDelbtn = (e: PointerEvent) => {
      const el = refCovDelBtn.current;
      if (el && !el.contains(e.target as Node)) setCovDelBtn(false);
    };
    const controller = new AbortController();
    const { signal } = controller;

    if (typeof document !== "undefined") {
      document.addEventListener("pointerdown", hideCoverDelbtn, { signal });
    }

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const hideDelBtnOnPointerOut = (e: PointerEvent) => {
      const el = refAvaDelBtn.current;
      if (el && !el.contains(e.target as Node)) setAvtDelBtn(false);
    };
    const controller = new AbortController();
    const { signal } = controller;

    if (typeof document !== "undefined") {
      document.addEventListener("pointerdown", hideDelBtnOnPointerOut, {
        signal,
      });
    }

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const closeOnOutsidePoint = (e: PointerEvent) => {
      const el = refGenBtn.current;
      if (el && !el.contains(e.target as Node)) setBtn(false);
    };
    const controller = new AbortController();
    const { signal } = controller;

    if (typeof document !== "undefined") {
      document.addEventListener("pointerdown", closeOnOutsidePoint, { signal });
    }

    return () => controller.abort();
  }, []);

  useDebounce(() => setDebounce(username), 500, [username]);

  useEffect(() => {
    const confirm = async () => {
      if (!check.success) {
        return;
      }

      try {
        setLoading(true);
        const params = new URLSearchParams({
          username: debounce,
        });
        const res = await fetch(
          `${BASE_URL}/api/update/username/${user?.id}?${params}`,
        );
        const { message, success } = await res.json();

        setCheck({ message, success });

        setLoading(false);
      } catch (error) {
        console.error(error);
      }
    };
    confirm();
  }, [debounce]);

  const strainName = () => {
    if (username.length >= 0 && username.length < 3) {
      setCheck({
        message: "Username must be more than two character",
        success: false,
      });
      return;
    }
    if (!/^(?!-)[a-zA-Z0-9_]*-*[a-zA-Z0-9_]*(?<!-)$/g.test(username)) {
      setCheck({
        message:
          "Username may only contain alphanumeric characters or single hyphen, and cannot begin or end with a special character",
        success: false,
      });
      return;
    }

    setCheck({ message: "", success: true });
  };

  useEffect(() => {
    const liveCheck = () => {
      strainName();
    };
    liveCheck();
  }, [username]);

  const profileCover = (int: "click" | "change") => {
    const el = covRef.current;
    if (int === "click") {
      el?.click();
      return;
    } else if (int === "change") {
      if (el && el.files) {
        const file = el.files[0];
        const [type, extension] = file.type.split("/");

        const kilo = (file.size / 1024).toFixed(0) + "KB";
        const mega = (file.size / 1024 / 1024).toFixed(2) + "MB";

        const size = file.size / 1024 <= 999 ? kilo : mega;

        setCover({
          name: file.name,
          size,
        });

        if (type !== "image" || !extension) {
          setCoverErr({
            error: "Cover can only be an image file",
            status: false,
          });
          return;
        }

        if (parseInt(mega) >= 10) {
          setCoverErr({ error: "Cover image size too large", status: false });
          return;
        }

        setCoverErr({ error: "", status: true });
      }
    }
  };

  const profilePhoto = (int: "click" | "change") => {
    const el = profRef.current;
    if (int === "click") {
      el?.click();
      return;
    } else if (int === "change") {
      if (el && el.files) {
        const file = el.files[0];
        const [type, extension] = file.type.split("/");

        const kilo = (file.size / 1024).toFixed(0) + "KB";
        const mega = (file.size / 1024 / 1024).toFixed(2) + "MB";

        const size = file.size / 1024 <= 999 ? kilo : mega;

        setPhoto({
          name: file.name,
          size,
        });

        if (type !== "image" || !extension) {
          seAvtErr({
            error: "Accepts only image file for avatar",
            status: false,
          });
          return;
        }

        if (parseInt(mega) >= 10) {
          seAvtErr({ error: "Avatar image size too large", status: false });
          return;
        }

        seAvtErr({ error: "", status: true });
      }
    }
  };

  useEffect(() => {
    if ((typeof document !== "undefined" && dialog) || popDel.pop) {
      document.body.style.overflowY = "hidden";
    } else if ((typeof document !== "undefined" && !dialog) || !popDel.pop) {
      document.body.style.overflowY = "visible";
    }
  }, [dialog, popDel.pop]);

  const dynamicBg = `${theme === "light" ? "bg-gray-300" : "bg-[#323232]"}`;

  const avatar =
    user?.gender === "male"
      ? "/male_avatar.jpg"
      : user?.gender === "female"
        ? "/female_avatar.jpg"
        : "/avatar_neutral.png";
  const cover = user?.cover || "/cover.png";

  return (
    <div className="flex flex-col">
      <div
        ref={refCovDelBtn}
        className={`w-auto max-sm:h-65 h-120 relative ${user && user.cover ? "hover:cursor-pointer" : "cursor-auto"}`}
        onClick={() => setCovDelBtn((c) => !c)}
      >
        <Image
          src={cover}
          width={1280}
          height={720}
          alt="cover_photo"
          className="object-cover h-full w-full"
        />
        <div
          className={`absolute ${theme === "light" ? "bg-gray-300/50" : "bg-[#323232]/70"} h-10 w-fit p-3 max-sm:p-2 rounded-2xl top-5 right-10 max-sm:right-5 transition-all duration-200 ${user?.cover && coverDelBtn ? "scale-100 opacity-100 pointer-events-auto" : "scale-50 opacity-0 pointer-events-none"}`}
        >
          <button
            onClick={() => setPopDel({ pop: true, opt: "cover" })}
            type="button"
            className="flex justify-between cursor-pointer items-center gap-2 h-full w-full max-sm:gap-1 pr-1 pretty-focus"
          >
            <MdDelete size={24} />
            <span className="text-[11px] font-mont">Cover</span>
          </button>
        </div>
        <div
          className={`absolute top-1/2 h-full w-full ${coverLoad ? "scale-100 opacity-100 pointer-events-auto" : "scale-0 opacity-0 pointer-events-none"}`}
        >
          <Spinner width="10" height="10" className="border-t-blue-500" />
        </div>
      </div>
      <div
        className={`relative min-h-screen w-auto rounded-t-3xl -mt-5 ${theme === "light" ? "bg-[#f4f4f4]" : "bg-zinc-900"}`}
      >
        <div
          ref={refAvaDelBtn}
          className={`h-fit w-fit ml-10 max-sm:ml-6 -mt-20 max-sm:-mt-10 relative ${user && user.image ? "hover:cursor-pointer" : "cursor-auto"}`}
          onClick={() => setAvtDelBtn((b) => !b)}
        >
          <div className="h-55 w-55 max-sm:h-35 max-sm:w-35 rounded-full border-3 border-zinc-900 bg-black outline-0 outline-zinc-500 outline-offset-2">
            <Image
              src={user?.image || avatar}
              alt={`${user?.name}`}
              width={540}
              height={540}
              className="object-cover w-full h-full rounded-full"
            />
          </div>
          <div
            className={`absolute bottom-0 -right-17 max-sm:-right-18 max-sm:-bottom-3 rounded-2xl ${dynamicBg} h-10 w-fit px-2 transition-all duration-200 origin-top-left ${user?.image && avtDelBtn ? "scale-100 pointer-events-auto opacity-100" : "scale-0 pointer-events-none opacity-0"}`}
          >
            <button
              type="button"
              className="flex justify-between cursor-pointer items-center gap-2 h-full w-full max-sm:gap-1 pr-1 pretty-focus"
              onClick={() => setPopDel({ pop: true, opt: "avatar" })}
            >
              <MdDelete size={24} />
              <span className="text-[11px] font-mont">Photo</span>
            </button>
          </div>
          <div
            className={`absolute top-[40%] max-sm:top-[35%] h-full w-full ${avtLoad ? "scale-100 opacity-100 pointer-events-auto" : "scale-0 opacity-0 pointer-events-none"}`}
          >
            <Spinner width="10" height="10" className="border-t-blue-500" />
          </div>
        </div>
        <div className="ml-5 max-sm:ml-3 flex flex-col mt-4 space-y-1.5 select-none">
          <span className="text-sm font-mont mb-5">{"@" + user?.username}</span>
          <span className="font-grotesk">{user?.email}</span>
          <span className="font-grotesk">{user?.name}</span>
          <div className="flex items-center gap-2">
            <BsFillCalendarDateFill size={19} />
            <span className="font-rob text-md">Joined</span>
            <div className="font-rob text-md">
              {new Date(user?.createdAt).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </div>
          </div>
          <button
            className={`flex items-center pretty-focus w-fit py-2 px-5 justify-start -ml-1 gap-2 mt-2 cursor-pointer border border-zinc-600 hover:shadow-md hover:shadow-zinc-700 rounded-3xl`}
            onClick={() => {
              fillUp();
              setDialog(true);
            }}
          >
            <CiEdit size={24} />
            <span className="cursor-pointer">Edit profile</span>
          </button>
        </div>
      </div>
      {/* Profile-editing dialog */}
      {/* ==================================================================================================================================== */}
      <div
        className={`fixed inset-0 ${photo.name || coverImage.name ? "max-xs:bottom-18.5" : "max-xs:top-10"} z-30 m-auto h-fit lg:w-[60%] md:w-[70%] max-md:w-[80%] rounded-3xl ${theme === "light" ? "bg-zinc-400" : "bg-[#131313]"} shadow-md shadow-black py-4 max-xs:py-2 ${dialog ? "scale-100 pointer-events-auto opacity-100" : "scale-125 pointer-events-none opacity-0"} transition-all duration-200`}
      >
        <form onSubmit={handleSubmit} className="px-5">
          <div className="flex flex-col w-full h-fit my-2">
            <label className="font-grotesk text-sm max-xs:text-[12px] max-xs:h-4">
              Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              name="name"
              className={`text-[17px] mt-2 font-rob h-10 max-xs:h-9 px-3 ${dynamicBg} transition-all duration-200 outline-none rounded-lg focus:shadow-sm focus:shadow-blue-600`}
            />
          </div>
          <div className="flex flex-col w-full h-fit my-2">
            <label className="font-grotesk text-sm max-xs:text-[12px] max-xs:h-4">
              Username
            </label>
            <div
              className={`flex items-center mt-2 h-10 max-xs:h-9 px-3 justify-between rounded-lg focus:shadow-sm focus:shadow-blue-600 ${dynamicBg} transition-all duration-200 outline-none`}
            >
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value.trim())}
                name="username"
                className={`text-[17px] font-rob h-full max-xs:h-5 max-sm:w-35 sm:flex-1 outline-none`}
              />
              {loading ? (
                <Spinner
                  width="5"
                  height="5"
                  className={`${theme === "dark" ? "border-t-zinc-50" : "border-t-blue-500"}`}
                />
              ) : check.success ? (
                <HiCheck className="text-green-500" size={24} />
              ) : (
                <BsInfoLg className="text-red-600" size={24} />
              )}
            </div>
            <span
              className={`${check.success ? "text-green-400" : "text-red-800"} ${!check.message ? "opacity-0" : "opacity-100"} text-sm max-xs:text-[12px] h-fit font-mont mt-2`}
            >
              {check.message}
            </span>
          </div>
          <div className="flex flex-col mb-5 max-xs:mb-2">
            <label className="text-sm mb-2 font-grotesk max-xs:text-[12px]">Gender</label>
            <button
              ref={refGenBtn}
              className={`flex items-center justify-between ${dynamicBg} relative w-full sm:w-1/2 gap-1.5 hover:cursor-pointer h-10 max-xs:h-9 px-3 transition-all duration-200 outline-none rounded-t-lg ${btn ? "rounded-b-none focus:shadow-none" : "rounded-b-lg focus:shadow-sm"} focus:shadow-blue-600`}
              type="button"
              onClick={() => setBtn((b) => !b)}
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
                className={`transition-transform duration-300 ease-in-out ${btn ? "rotate-180" : ""}`}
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
                className={`absolute h-fit w-full rounded-b-2xl origin-top ${dynamicBg} py-2 top-10 max-xs:top-9 left-0 transition-all duration-300 ${btn ? "opacity-100 pointer-events-auto scale-y-100" : "scale-y-0 scale-x-100 pointer-events-none opacity-0"}`}
              >
                <div className="flex flex-col h-full w-full">
                  <div
                    className="flex justify-between items-center h-10 sm:h-9 hover:bg-blue-500 px-5"
                    onClick={() => setGender("male")}
                  >
                    <span className="font-grotesk">Male</span>
                    {gender === "male" && <HiCheck size={24} />}
                  </div>
                  <div
                    className="flex justify-between items-center h-10 sm:h-9 hover:bg-blue-500 px-5"
                    onClick={() => setGender("female")}
                  >
                    <span className="font-grotesk">Female</span>
                    {gender === "female" && <HiCheck size={24} />}
                  </div>
                  <div
                    className="flex justify-between items-center h-10 sm:h-9 hover:bg-blue-500 px-5"
                    onClick={() => setGender("other")}
                  >
                    <span className="font-grotesk">Other</span>
                    {gender === "other" && <HiCheck size={24} />}
                  </div>
                  <div
                    className="flex justify-between items-center h-10 sm:h-9 hover:bg-blue-500 px-5 rounded-b-xl"
                    onClick={() => setGender("prefer_not_to_say")}
                  >
                    <span className="font-grotesk">Prefer not to say</span>
                    {gender === "prefer_not_to_say" && <HiCheck size={24} />}
                  </div>
                </div>
              </div>
            </button>
          </div>
          {avtErr.error && (
            <div className="block font-mont text-red-600 text-sm max-xs:text-[10px] h-8 max-xs:h-6 w-fit">
              {avtErr.error}
            </div>
          )}
          {coverErr.error && (
            <div className="block font-mont text-red-600 text-sm max-xs:text-[10px] h-8 max-xs:h-6 w-fit">
              {coverErr.error}
            </div>
          )}
          <div className="flex max-sm:flex-col max-sm:items-start flex-row items-center gap-10 max-sm:gap-2">
            <div
              className={`flex flex-col ${photo.name || coverImage.name ? "flex-1" : "flex-none"}`}
            >
              <div
                className="flex items-center gap-2 cursor-pointer h-fit w-fit border p-2 rounded-2xl transition-shadow duration-200 hover:shadow-md hover:shadow-blue-700 active:shadow-none"
                onClick={() => profilePhoto("click")}
              >
                <GrCloudUpload className="text-blue-300 text-3xl max-sm:text-2xl" />
                <div className="flex flex-col">
                  <span className="font-grotesk max-sm:text-sm max-xs:text-[10px]">
                    Upload a profile picture
                  </span>
                  <span className="font-mont text-[10px] max-xs:text-[8px]">
                    Less than 10MB
                  </span>
                </div>
                <input
                  ref={profRef}
                  type="file"
                  onChange={() => profilePhoto("change")}
                  hidden={true}
                  name="avatar"
                />
              </div>
              {photo && (
                <div className="flex flex-col font-rob items-start justify-center gap-2 mt-2 w-fit h-fit break-all">
                  <div className="font-rob line-clamp-1 max-xs:text-[10px]">
                    {photo.name}
                  </div>
                  <div className="font-rob max-xs:text-[10px]">
                    {photo.size}
                  </div>
                </div>
              )}
            </div>
            <div
              className={`flex flex-col ${photo.name || coverImage.name ? "flex-1" : "flex-none"}`}
            >
              <div
                className="flex items-center gap-2 cursor-pointer h-fit w-fit border p-2 rounded-2xl transition-shadow duration-200 hover:shadow-md hover:shadow-blue-700 active:shadow-none"
                onClick={() => profileCover("click")}
              >
                <GrCloudUpload className="text-blue-300 text-3xl max-sm:text-2xl" />
                <div className="flex flex-col">
                  <span className="font-grotesk max-sm:text-sm max-xs:text-[10px]">
                    Upload a cover image
                  </span>
                  <span className="font-mont text-[10px] max-xs:text-[8px]">
                    Less than 10MB
                  </span>
                </div>
                <input
                  ref={covRef}
                  type="file"
                  onChange={() => profileCover("change")}
                  hidden={true}
                  name="cover"
                />
              </div>
              {coverImage && (
                <div className="flex flex-col items-start justify-center gap-2 mt-2 w-fit h-fit break-all">
                  <div className="font-rob line-clamp-1 max-xs:text-[10px]">
                    {coverImage.name}
                  </div>
                  <div className="font-rob max-xs:text-[10px]">
                    {coverImage.size}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-10 max-sm:gap-7 max-sm:mx-2 h-10 mx-5 mt-5 max-xs:mt-2">
            <button
              disabled={
                (!!check.message && !check.success) ||
                (!!coverErr.error && !coverErr.status) ||
                (!!avtErr.error && !avtErr.status)
              }
              type="submit"
              className={`font-rob pretty-focus ${(check.message && !check.success) || (coverErr.error && !coverErr.status) || (avtErr.error && !avtErr.status) ? "cursor-not-allowed" : "cursor-pointer"}`}
            >
              Update
            </button>
            <button
              type="button"
              className="cursor-pointer font-rob pretty-focus"
              onClick={() => setDialog(false)}
            >
              Close
            </button>
          </div>
        </form>
      </div>
      {/* ================================================================================================================================================================== */}
      {/* Dialog frame */}
      <div
        className={`fixed inset-0 m-auto h-fit p-4 w-[40%] max-sm:w-[80%] rounded-3xl ${theme === "light" ? "bg-[#cac9c9]" : "bg-[#131313]"} shadow-md shadow-black ${popDel.pop ? "scale-100 pointer-events-auto opacity-100" : "scale-125 pointer-events-none opacity-0"} transition-all duration-300`}
      >
        <div className="flex flex-col gap-10 items-start justify-center">
          <span className="font-mont text-sm">{dialogInfo}</span>
          <div className="flex w-full h-fit justify-end items-center gap-7 pr-2">
            <button
              className="pretty-focus font-mont text-sm cursor-pointer"
              onClick={deleteController}
            >
              Delete
            </button>
            <button
              className="pretty-focus font-mont text-sm cursor-pointer"
              onClick={() => setPopDel({ pop: false })}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Account;
