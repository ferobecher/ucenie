"use client";

import { useT } from "./LangProvider";

export const Footer = () => <footer className="wrap wide site-foot"><p>{useT().t.footer}</p></footer>;
