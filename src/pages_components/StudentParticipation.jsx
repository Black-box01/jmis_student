"use client";

import React from "react";
import { makeStudentResourcePage, fmtDate } from "./StudentResourceKit.jsx";
import { RiMedalLine } from "react-icons/ri";

const scoreBadge = (n) => {
  const v = Number(n);
  const cls = v >= 4 ? "ok" : v >= 2 ? "info" : "warn";
  return <span className={"ap-badge " + cls}>{v}/5</span>;
};

export default makeStudentResourcePage({
  table: "jmis_class_participation",
  title: "Participation",
  icon: RiMedalLine,
  personal: true,
  empty: "Your teachers have not recorded any class participation marks for you yet.",
  columns: [
    { key: "date", label: "Date", render: (r) => fmtDate(r.date) },
    { key: "subject", label: "Subject" },
    { key: "score", label: "Score", render: (r) => scoreBadge(r.score) },
    { key: "note", label: "Note", render: (r) => r.note || "—" },
  ],
});
