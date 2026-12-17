import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const RouterContext = createContext({
  pathname: "/",
  navigate: () => {},
});

export function normalizePath(path) {
  if (!path) return "/";
  const [clean] = path.split("?");
  const [withoutHash] = clean.split("#");
  if (withoutHash.length > 1 && withoutHash.endsWith("/")) {
    return withoutHash.slice(0, -1);
  }
  return withoutHash || "/";
}

export function RouterProvider({ children }) {
  const [pathname, setPathname] = useState(() =>
    normalizePath(window.location.pathname)
  );

  useEffect(() => {
    function handlePopState() {
      setPathname(normalizePath(window.location.pathname));
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((to) => {
    if (!to) return;
    if (to.startsWith("http://") || to.startsWith("https://")) {
      window.open(to, "_blank", "noopener,noreferrer");
      return;
    }

    const [pathPart, hashPart] = to.split("#");
    const targetPath = normalizePath(pathPart || pathname);
    const currentPath = normalizePath(window.location.pathname);

    if (targetPath !== currentPath || hashPart) {
      const nextUrl = hashPart ? `${targetPath}#${hashPart}` : targetPath;
      window.history.pushState({}, "", nextUrl);
      setPathname(targetPath);
    }

    if (hashPart) {
      requestAnimationFrame(() => {
        const element = document.getElementById(hashPart);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [pathname]);

  return (
    <RouterContext.Provider value={{ pathname, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  return useContext(RouterContext);
}

export function Link({ to, onClick, children, ...rest }) {
  const { navigate } = useRouter();

  function handleClick(event) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    if (onClick) onClick(event);
    navigate(to);
  }

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
