"use client";

import React from "react";
import { makeStudentResourcePage } from "./StudentResourceKit.jsx";
import { RiChatNewLine } from "react-icons/ri";

const ratingBadge = (n) => {
  const v = Number(n);
  const cls = v >= 7 ? "ok" : v >= 4 ? "info" : "warn";
  return <span className={"ap-badge " + cls}>{v}/10</span>;
};

export default makeStudentResourcePage({
  table: "jmis_student_reviews",
  title: "Teacher Reviews",
  icon: RiChatNewLine,
  personal: true,
  empty: "No teacher reviews have been recorded for you yet.",
  columns: [
    { key: "subject", label: "Subject" },
    { key: "term", label: "Term", render: (r) => r.term || "—" },
    { key: "rating", label: "Rating", render: (r) => ratingBadge(r.rating) },
    { key: "review", label: "Comment", render: (r) => r.review || "—" },
  ],
});
