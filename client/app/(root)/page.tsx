import React from "react";
import type { Metadata } from "next";
import { getConfig } from "@/config/loader";
import type { Section } from "@/config/schema";
import { pageMetadata } from "@/config/seo";
import { heroSchema } from "@/components/home/schema";
import { AboutSection } from "@/components/common/Index";
import MenuPreview from "@/components/home/MenuPreview";
import StatsPreview from "@/components/home/StatsPreview";
import Hours from "@/components/home/Hours";
import { ReservationCta } from "@/components/home/ReservationCta";
import { Newsletter } from "@/components/home/Newsletter";
import { Marquee } from "@/components/home/Marquee";
import { PhotoReel } from "@/components/home/PhotoReel";
import HeroLayout from "@/components/home/HeroLayout";
import "@/components/home/home.css";

export function generateMetadata(): Metadata {
  const { pages } = getConfig();
  return pageMetadata({
    title: pages.home.seo.title,
    description: pages.home.seo.description,
    path: "/",
  });
}

export const revalidate = 60;

const HomePage: React.FC = async () => {
  const config = getConfig();

  const render = (section: Section, index: number) => {
    switch (section.type) {
      case "hero":
        return (
          <HeroLayout
            props={heroSchema.parse(section.props)}
            variant={section.variant}
            business={config.business}
            reservationsEnabled={config.pages.reservations?.enabled === true}
          />
        );
      case "about":
        return (
          <AboutSection section={section} content={config.content.about} />
        );
      case "menuPreview":
        return <MenuPreview first={index === 0} />;
      case "stats":
        return <StatsPreview />;
      case "hoursLocation":
        return <Hours />;
      case "reservationCta":
        return config.features.reservations ? (
          <ReservationCta section={section} />
        ) : null;
      case "marquee":
        return <Marquee section={section} />;
      case "photoReel":
        return <PhotoReel section={section} />;
      case "newsletter":
        return config.features.newsletter ? (
          <Newsletter section={section} />
        ) : null;
      default:
        return null;
    }
  };

  return (
    <>
      {config.pages.home.sections
        .filter((section) => section.enabled)
        .map((section, index) => {
          const content = render(section, index);
          if (!content) return null;
          return index === 0 ? (
            <React.Fragment key={section.id}>{content}</React.Fragment>
          ) : (
            <div key={section.id} className="home-reveal">
              {content}
            </div>
          );
        })}
    </>
  );
};

export default HomePage;
