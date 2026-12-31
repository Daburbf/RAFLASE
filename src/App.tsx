import { useCallback, useEffect, useState } from 'react';
import { CurvedFrameCarousel } from './components/CurvedFrameCarousel';
import { FeaturedFramesSection } from './components/FeaturedFramesSection';
import { Footer } from './components/Footer';
import { FramesCatalogPage } from './components/FramesCatalogPage';
import { Header } from './components/Header';
import { PhotoboothStudio } from './components/PhotoboothStudio';
import { DEFAULT_FRAMES, GENRE_ORDER } from './data/frames';
import type { FrameGenre, FrameTemplate } from './types/booth';

export type AppPage = 'home' | 'catalog' | 'studio';

interface RouteState {
  page: AppPage;
  genre: 'all' | FrameGenre;
}

function parseHashRoute(): RouteState {
  const hash = window.location.hash;
  if (hash.startsWith('#/frames')) {
    const queryIndex = hash.indexOf('?');
    if (queryIndex !== -1) {
      const params = new URLSearchParams(hash.slice(queryIndex + 1));
      const genreParam = params.get('genre');
      if (genreParam && GENRE_ORDER.includes(genreParam as 'all' | FrameGenre)) {
        return { page: 'catalog', genre: genreParam as 'all' | FrameGenre };
      }
    }
    return { page: 'catalog', genre: 'all' };
  }
  if (hash.startsWith('#/studio')) {
    return { page: 'studio', genre: 'all' };
  }
  return { page: 'home', genre: 'all' };
}

export function App() {
  const [frames, setFrames] = useState<FrameTemplate[]>(DEFAULT_FRAMES);
  const [selectedFrame, setSelectedFrame] = useState<FrameTemplate>(DEFAULT_FRAMES[0]);
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute());

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToHome = useCallback((sectionId?: string) => {
    const targetHash = sectionId && sectionId !== 'top' ? `#${sectionId}` : '#/';
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute({ page: 'home', genre: 'all' });

    window.setTimeout(() => {
      if (sectionId && sectionId !== 'top') {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 30);
  }, []);

  const navigateToCatalog = useCallback((genre: 'all' | FrameGenre = 'all') => {
    const nextHash = genre === 'all' ? '#/frames' : `#/frames?genre=${genre}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute({ page: 'catalog', genre });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToStudio = useCallback(() => {
    if (window.location.hash !== '#/studio') {
      window.location.hash = '#/studio';
    } else {
      setRoute({ page: 'studio', genre: 'all' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectFrameAndGoStudio = useCallback(
    (frame: FrameTemplate) => {
      setSelectedFrame(frame);
      navigateToStudio();
    },
    [navigateToStudio]
  );

  const handleAddCustomFrame = useCallback(
    (newFrame: FrameTemplate) => {
      setFrames((prev) => [newFrame, ...prev]);
      setSelectedFrame(newFrame);
      navigateToStudio();
    },
    [navigateToStudio]
  );

  const handleCatalogGenreChange = useCallback((genre: 'all' | FrameGenre) => {
    const nextHash = genre === 'all' ? '#/frames' : `#/frames?genre=${genre}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
    setRoute({ page: 'catalog', genre });
  }, []);

  const featuredFrames = frames.filter((f) => f.isFeatured);

  return (
    <div id="top">
      <Header
        currentPage={route.page}
        onNavigateHome={() => navigateToHome('top')}
        onNavigateCatalog={() => navigateToCatalog('all')}
        onNavigateStudio={navigateToStudio}
      />

      <main key={route.page} className="page-transition">
        {route.page === 'catalog' && (
          <FramesCatalogPage
            frames={frames}
            selectedFrameId={selectedFrame.id}
            initialGenre={route.genre}
            onGenreChange={handleCatalogGenreChange}
            onSelectFrameAndGoStudio={handleSelectFrameAndGoStudio}
            onAddCustomFrame={handleAddCustomFrame}
          />
        )}

        {route.page === 'studio' && (
          <PhotoboothStudio
            frames={frames}
            selectedFrame={selectedFrame}
            onSelectFrame={setSelectedFrame}
            onOpenCatalog={() => navigateToCatalog('all')}
          />
        )}

        {route.page === 'home' && (
          <>
            <section
              id="featured-frames"
              className="hero-editorial"
              aria-labelledby="hero-heading"
            >
              <div className="container">
                <div className="hero-editorial-copy">
                  <h1 id="hero-heading" className="hero-editorial-title">
                    Photobooth Online, Pilih Frame Sesuai Gayamu.
                  </h1>
                  <p className="hero-editorial-lead">
                    Pilih frame paling populer di bawah, arahkan kursor untuk melihat pratinjau,
                    lalu klik untuk langsung mulai foto.
                  </p>
                </div>
              </div>

              <CurvedFrameCarousel
                frames={featuredFrames}
                selectedFrameId={selectedFrame.id}
                onSelectFrame={handleSelectFrameAndGoStudio}
              />
            </section>

            <FeaturedFramesSection
              frames={frames}
              onSelectFrame={handleSelectFrameAndGoStudio}
              onOpenCatalog={navigateToCatalog}
            />
          </>
        )}
      </main>

      <Footer
        showClosingCta={route.page !== 'studio'}
        onNavigateHome={navigateToHome}
        onNavigateCatalog={navigateToCatalog}
        onNavigateStudio={navigateToStudio}
      />
    </div>
  );
}
