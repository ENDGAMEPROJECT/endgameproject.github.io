"use client";
import * as React from "react";
import { useState, useEffect, useContext, useRef } from "react";
import { ThemeContext } from "@/components/ThemeContext";
import { useTranslation } from "react-i18next";
import { cn, translator } from "@/lib/utils";

import SEO from "@/components/SEOWrapper";
import { getPageMetadata } from "@/constants/metadata";
import { partners } from "@/constants/partners";
import Heading from "@/components/ui/heading";
import Text from "@/components/ui/text";
import Flag from "@/components/ui/flag";
import { Badge } from "@/components/ui/badge";
import LanguageIcon from "@mui/icons-material/Language";
import ChevronRight from "@mui/icons-material/ChevronRight";

// Order of the entities in the side menu
const partnerOrder = ["uef", "ftb", "upm", "mdt", "bmu", "fnt"];

// Logo above the partner name: the VISIBLE logo is LOGO_HEIGHT px tall.
// Each logo file has transparent space around it, so per partner we note (in the
// file's own pixels) the file height and the empty space at the top, bottom and
// left. The image is then scaled up so the visible part measures LOGO_HEIGHT, and
// negative margins cancel the empty space, so it lines up with the title.
// If a logo file changes, update its numbers here.
const LOGO_HEIGHT = 70;
const logoCrop = {
  upm: { h: 152, top: 17, bottom: 19, left: 23 },
  uef: { h: 234, top: 32, bottom: 32, left: 32 },
  bmu: { h: 170, top: 16, bottom: 12, left: 15 },
  mdt: { h: 646, top: 125, bottom: 125, left: 154 },
  ftb: { h: 512, top: 61, bottom: 79, left: 79 },
  fnt: { h: 272, top: 0, bottom: 0, left: 1 },
};
const logoStyle = (id) => {
  const crop = logoCrop[id];
  if (!crop) return { height: LOGO_HEIGHT };
  const scale = LOGO_HEIGHT / (crop.h - crop.top - crop.bottom);
  return {
    height: crop.h * scale,
    marginTop: -crop.top * scale,
    marginBottom: -crop.bottom * scale,
    marginLeft: -crop.left * scale,
  };
};

// Height of the sticky title banner (px); the side menu sticks right below it
const TITLE_HEIGHT = 128;
// How far the title banner tucks underneath the site header (hidden), to avoid any gap
const TITLE_OVERLAP = 8;

// Turns links written as [text](https://url) inside a text into real links.
// Also accepts a list of texts (shown one per line).
const LINK_PATTERN = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const withLinks = (content) => {
  if (Array.isArray(content)) {
    return content.map((item, index) => (
      <React.Fragment key={index}>
        {index > 0 && <br />}
        {withLinks(item)}
      </React.Fragment>
    ));
  }
  const parts = [];
  let last = 0;
  for (const match of String(content).matchAll(LINK_PATTERN)) {
    parts.push(content.slice(last, match.index));
    parts.push(
      <a
        key={match.index}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="text-myPrimary underline underline-offset-2 hover:opacity-80"
      >
        {match[1]}
      </a>,
    );
    last = match.index + match[0].length;
  }
  parts.push(String(content).slice(last));
  return parts;
};

const initials = (name) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

export default function Partners() {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;
  const metadata = getPageMetadata("partners", currentLang);

  const [selectedId, setSelectedId] = useState(partnerOrder[0]);

  // Where the site header (also sticky, at top: -1px) ends, so the title sticks right below it
  const [headerBottom, setHeaderBottom] = useState(0);
  useEffect(() => {
    const header = document.getElementById("header_home");
    if (!header) return;
    const update = () =>
      setHeaderBottom(Math.floor(header.getBoundingClientRect().height) - 1);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  // Height of the side menu: the sticky title stops this much before the end of the
  // content, so that title and side menu start scrolling away at the same moment
  const navRef = useRef(null);
  const [navHeight, setNavHeight] = useState(0);
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const update = () => setNavHeight(nav.getBoundingClientRect().height);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    return () => observer.disconnect();
  }, []);

  const partner = partners[selectedId];

  const name = translator(
    currentLang,
    partner.name,
    partner.name_es,
    partner.name_sr,
    partner.name_fi,
  );
  const about = translator(
    currentLang,
    partner.about_en,
    partner.about_es,
    partner.about_sr,
    partner.about_fi,
  );
  const previousProjects = translator(
    currentLang,
    partner.previousProjects_en,
    partner.previousProjects_es,
    partner.previousProjects_sr,
    partner.previousProjects_fi,
  );
  const members = partner.members || [];

  // logo for the current theme: horizontal version when there is one
  const { webTheme } = useContext(ThemeContext);
  const logo =
    webTheme == "light"
      ? partner.logoHorizontalLight || partner.logoLight
      : partner.logoHorizontal || partner.logo;

  return (
    <>
      <SEO
        title={metadata.title}
        description={metadata.description}
        keywords={metadata.keywords}
      />
      {/* sticky title: stays fixed just below the site header while scrolling.
          The opaque page-coloured layer underneath keeps the semi-transparent
          colour looking exactly the same, without content showing through. */}
      {/* It also extends TITLE_OVERLAP px up underneath the header (which is opaque and on
          top: z-50), so sub-pixel rounding in any browser or zoom can never open a gap. */}
      {/* wrapper: holds the title and the content; both sticky parts stop at its end */}
      <div className="relative">
        {/* keeps the title's place in the layout */}
        <div aria-hidden="true" style={{ height: TITLE_HEIGHT }} />
        {/* The sticky title lives in this invisible layer, which ends one side-menu height
            before the end of the content. A sticky element can't leave its parent, so the
            title starts scrolling away exactly when the side menu does (when the end of
            the content reaches the bottom of the screen). */}
        <div
          className="absolute inset-x-0 z-40 pointer-events-none"
          style={{ top: -TITLE_OVERLAP, bottom: navHeight }}
        >
          <div
            className="md:sticky bg-background300 pointer-events-auto"
            style={{
              top: headerBottom - TITLE_OVERLAP,
              paddingTop: TITLE_OVERLAP,
            }}
          >
            <div
              className="bg-primary-900/15 flex items-center justify-center"
              style={{ height: TITLE_HEIGHT }}
            >
              <Heading level="h1" className="my-0">
                {t("partnersPage.title")}
              </Heading>
            </div>
          </div>
        </div>
        <main className="flex flex-col md:flex-row md:min-h-[80dvh]">
          {/* *********SIDE MENU********* */}
          {/* desktop: sticky right below the title and fills the rest of the screen height.
              mobile: not sticky (scrolls with the page) and the buttons wrap onto several lines */}
          <nav
            ref={navRef}
            className="md:sticky z-30 self-start w-full md:w-72 lg:w-80 xl:w-96  2xl:w-[470px] 2xl:ml-12 shrink-0 md:h-[var(--sidebar-h)] overflow-y-auto bg-background300 "
            style={{
              top: headerBottom + TITLE_HEIGHT,
              "--sidebar-h": `calc(100dvh - ${headerBottom + TITLE_HEIGHT}px)`,
            }}
          >
            {/* each entity is a separate card; the selected one is tinted with the
                primary colour, outlined, and its text and arrow are primary */}
            <ul className="flex flex-wrap md:flex-col md:flex-nowrap gap-2 p-3">
              {partnerOrder.map((id) => {
                const isActive = id === selectedId;
                return (
                  <li key={id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedId(id)}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "w-full flex items-center justify-between gap-4 px-4 py-2 md:px-6 md:py-4 rounded-md text-left text-lg font-title transition-colors whitespace-nowrap",
                        isActive
                          ? "font-bold text-myPrimary bg-primary/25 "
                          : "text-myText bg-background200 [.dark_&]:bg-background400 hover:text-myPrimary",
                      )}
                    >
                      {partners[id].shortname || partners[id].name}
                      {/* arrow only on desktop */}
                      <span className="hidden md:inline-flex">
                        <ChevronRight fontSize="small" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* *********PARTNER DETAIL********* */}
          <section className="flex-1 min-w-0 standard_margin flex flex-col gap-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-3 mb-4">
                {/* on mobile the flag goes next to the logo; on desktop, next to the name */}
                <div className="flex items-center gap-4 justify-between ">
                  {logo && (
                    <img
                      src={logo}
                      alt={name}
                      className="w-auto max-w-full min-w-0 object-contain"
                      style={logoStyle(selectedId)}
                    />
                  )}
                  <Flag
                    country={partner.country}
                    className="md:hidden h-8 w-12"
                  />
                </div>
                {/* flag uses the title's font size (1em) */}
                <div className="flex items-center gap-3 text-32 sm:text-36">
                  <Heading level="h2" className="text-myText text-left mb-0">
                    {name}
                  </Heading>
                  <Flag
                    country={partner.country}
                    className="hidden md:block h-[1em] w-[1.5em] ml-2"
                  />
                </div>
                {/* website tag: opens the partner's website in a new tab */}
                {partner.link && (
                  <a
                    href={partner.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group w-fit"
                  >
                    <Badge
                      variant="primary"
                      className="items-center gap-1.5 normal-case !bg-primary950"
                    >
                      <LanguageIcon sx={{ fontSize: 16 }} />
                      {/* the underline goes on the text itself: it doesn't pass
                          through the badge (inline-flex) from the link */}
                      <span className="underline-offset-4 group-hover:underline">
                        {partner.link
                          .replace(/^https?:\/\/(www\.)?/, "")
                          .replace(/\/$/, "")}
                      </span>
                    </Badge>
                  </a>
                )}
              </div>

              <div className="flex flex-col gap-8">
                <div className="flex flex-col gap-3">
                  <Heading level="h4" className="text-myText">
                    {t("partnersPage.about")}
                  </Heading>
                  {about && <Text className="!text-myTextLessContrast">{withLinks(about)}</Text>}
                </div>
                <div className="flex flex-col gap-3">
                  <Heading level="h4" className="">
                    {t("partnersPage.previousProjects")}
                  </Heading>

                  {previousProjects && (
                    <Text className="!text-myTextLessContrast">{withLinks(previousProjects)}</Text>
                  )}
                </div>
              </div>
            </div>

            {members.length > 0 && (
              <div className="flex flex-col gap-4">
                <Heading level="h4" className="text-myText">
                  {t("partnersPage.members")}
                </Heading>
                <ul className="grid lg:grid-cols-2  gap-6">
                  {members.map((member, index) => (
                    <li key={index} className="flex flex-col gap-1">
                      {member.photo ? (
                        <img
                          src={`assets/images/members/${member.photo}`}
                          alt={member.name}
                          className="w-24 h-24 rounded-full object-cover mb-2"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-grey400 mb-2 flex items-center justify-center font-title text-xl text-myText">
                          {initials(member.name)}
                        </div>
                      )}
                      <Text type="small" className="font-bold">
                        {member.name}
                      </Text>
                      <div className="flex items-center">
                        <Text type="small" className="!text-primary300">
                          {translator(
                            currentLang,
                            member.role_en,
                            member.role_es,
                            member.role_sr,
                            member.role_fi,
                          )}
                        </Text>
                        {/* drawn dot: centred vertically on the text line, whatever the font */}
                        {member.title_en && (
                          <>
                            <span
                              aria-hidden="true"
                              className="mx-2 w-1 h-1 shrink-0 rounded-full !bg-grey300"
                            />
                            <Text type="small" className="!text-grey300">
                              {translator(
                                currentLang,
                                member.title_en,
                                member.title_es,
                                member.title_sr,
                                member.title_fi,
                              )}
                            </Text>
                          </>
                        )}
                      </div>

                      <Text type="small">
                        {translator(
                          currentLang,
                          member.description_en,
                          member.description_es,
                          member.description_sr,
                          member.description_fi,
                        )}
                      </Text>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </main>
      </div>
    </>
  );
}
