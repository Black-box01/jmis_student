"use client";

import React from "react";
import { makeStudentResourcePage, fmtDate } from "./StudentResourceKit.jsx";
import { RiFileTextLine } from "react-icons/ri";

export default makeStudentResourcePage({
  table: "jmis_assignments",
  title: "Assignments",
  icon: RiFileTextLine,
  layout: "cards",
  empty: "No assignments or projects for your class right now.",
  card: {
    title: (r) => r.title,
    meta: (r) => [
      r.subject,
      r.assignment_type && r.assignment_type !== "assignment" ? r.assignment_type : null,
      r.due_date ? `Due ${fmtDate(r.due_date)}` : null,
    ].filter(Boolean),
    body: (r) => r.instructions,
    file: (r) => r.attachment_url,
  },
});
