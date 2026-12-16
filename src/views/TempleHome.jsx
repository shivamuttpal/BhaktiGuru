'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import '../landing/landing.css';
import '../temple/temple.css';
import { MembershipProvider } from '../temple/FoundingMember';
import WorldCanvas from '../temple/WorldCanvas';
import useJourney from '../temple/useJourney';
import Nav from '../temple/sections/Nav';
import { Hero, Gates, Courtyard } from '../temple/sections/Opening';
import { Maharishi, Kundli, Muhurat } from '../temple/sections/Chambers';
import { TempleMap, Companion, Philosophy, Community } from '../temple/sections/Journey';
import { Supporters, Finale, Footer } from '../temple/sections/Closing';
import { scrollToId } from '../temple/ui';

/**
 * The mandir uses photographic layers. The star chamber adds a Three.js sky.
 */
export default function TempleHome() {
  const world = useRef(null);
  const onFrame = useCallback(journey => world.current?.update(journey), []);
  const { chapter, shrine } = useJourney(onFrame);

  // Links from other pages (e.g. the legal footer) arrive as "/#section".
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return undefined;
    const timer = setTimeout(() => scrollToId(id), 400);
    return () => clearTimeout(timer);
  }, []);


  return (
    <div className="tg" data-chapter-now={chapter}>
      <WorldCanvas ref={world} active={chapter >= 3 && chapter <= 5} />
      <MembershipProvider autoOpenAfter={10000}>
        <Nav chapter={chapter} />
        <main id="main" className="tg-main">
          <Hero />
          <Gates />
          <Courtyard shrine={shrine} />
          <Maharishi />
          <Kundli />
          <Muhurat />
          <TempleMap />
          <Companion />
          <Philosophy />
          <Community />
          <Supporters />
          <Finale />
        </main>
        <Footer />
      </MembershipProvider>
    </div>
  );
}
