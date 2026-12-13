"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Site } from "./site";
import Hero from "./hero";

export default function Home() {
  const [name, setName] = useState("");
  const router = useRouter();
  return (
    <Site bare>
      <Hero
        name={name}
        setName={setName}
        onGo={() =>
          router.push(
            "/gallery" +
              (name.trim() ? "?name=" + encodeURIComponent(name.trim()) : ""),
          )
        }
      />
    </Site>
  );
}
