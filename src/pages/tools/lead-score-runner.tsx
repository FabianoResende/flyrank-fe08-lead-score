import React from "react";
import dynamic from "next/dynamic";
import Head from "next/head";

const ChatRunner = dynamic(
  () => import("../../components/chat/ChatRunner"),
  { ssr: false }
);

export default function Page() {
  return (
    <>
      <Head>
        <title>Streaming Chat FE-06 | Fabiano Resende</title>
        <meta
          name="description"
          content="Interface de chat com IA em streaming, respostas progressivas e controle de interrupção."
        />
      </Head>

      <main style={{ padding: 24 }}>
        <h1>Streaming Chat FE-06</h1>
        <ChatRunner />
      </main>
    </>
  );
}