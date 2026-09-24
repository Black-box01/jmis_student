"use client";

import React from "react";
import { makeStudentResourcePage } from "./StudentResourceKit.jsx";
import { RiNodeTree } from "react-icons/ri";

export default makeStudentResourcePage({
  table: "jmis_scheme_of_work",
  title: "Scheme of Work",
  icon: RiNodeTree,
  layout: "cards",
  empty: "Your teachers have not published a scheme of work for your class yet.",
  card: {
    title: (r) => r.topic || `${r.subject} scheme`,
    meta: (r) => [r.subject, r.term].filter(Boolean),
    body: (r) => r.content,
    file: (r) => r.file_url,
  },
});
