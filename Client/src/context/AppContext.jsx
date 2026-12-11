import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { translations } from "../translations/translations";

const API_BASE_URL = (import.meta.env.VITE_BASE_URL || "http://localhost:4000").replace(/\/+$/, "");
axios.defaults.baseURL = API_BASE_URL;
axios.defaults.withCredentials = true;

export const normalizeRole = (role) => {
  const value = String(role || "").trim().toLowerCase();
  if (["user", "customer"].includes(value)) return "farmer";
  if (["superadmin", "super-admin"].includes(value)) return "superadmin";
  if (value === "admin") return "admin";
  if (value === "owner") return "owner";
  if (value === "farmer") return "farmer";
  return value || "farmer";
};

const setAuthToken = (jwtToken) => {
  if (jwtToken) {
    axios.defaults.headers.common["Authorization"] = `Bearer ${jwtToken}`;
    return;
  }
  delete axios.defaults.headers.common["Authorization"];
};

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const navigate = useNavigate();
  const currency = import.meta.env.VITE_CURRENCY || "₹";

  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(localStorage.getItem("token")));
  const [isOwner, setIsOwner] = useState(() => localStorage.getItem("isOwner") === "true");
  const [showLogin, setShowLogin] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [tractors, setTractors] = useState([]);
  const [tractorsLoading, setTractorsLoading] = useState(true);
  const [favourites, setFavourites] = useState([]);
  const [compareIds, setCompareIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("agri_compare") || "[]");
    } catch {
      return [];
    }
  });

  const refreshPromiseRef = useRef(null);

  const [language, setLanguage] = useState(() => localStorage.getItem("agri_language") || "en");

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => {
      const nextLang = prev === "en" ? "hi" : "en";
      localStorage.setItem("agri_language", nextLang);
      toast.success(nextLang === "hi" ? "भाषा हिन्दी में बदली गई" : "Language switched to English");
      return nextLang;
    });
  }, []);

  const changeLanguage = useCallback((nextLang) => {
    if (!["en", "hi"].includes(nextLang)) return;
    setLanguage(nextLang);
    localStorage.setItem("agri_language", nextLang);
  }, []);

  const t = useCallback(
    (key) => translations[language]?.[key] || translations["en"]?.[key] || key,
    [language]
  );

  const clearLocalSession = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("isOwner");
    setToken(null);
    setUser(null);
    setIsOwner(false);
    setFavourites([]);
    setAuthToken(null);
  }, []);

  const fetchFavourites = useCallback(async () => {
    if (!localStorage.getItem("token")) {
      setFavourites([]);
      return;
    }
    try {
      const { data } = await axios.get("/api/user/favourites");
      if (data.success && Array.isArray(data.favourites)) {
        setFavourites(data.favourites.map((item) => (typeof item === "string" ? item : item._id)));
      }
    } catch {
      // Ignore if endpoint unavailable or unauthenticated
    }
  }, []);

  const toggleFavourite = useCallback(
    async (tractorId) => {
      if (!token) {
        setAuthMode("login");
        setShowLogin(true);
        toast.error(language === "hi" ? "पसंदीदा जोड़ने के लिए कृपया लॉग इन करें" : "Please sign in to save equipment");
        return;
      }
      try {
        const { data } = await axios.post(`/api/user/favourites/${tractorId}`);
        if (data.success && Array.isArray(data.favourites)) {
          const ids = data.favourites.map((item) => (typeof item === "string" ? item : item._id));
          setFavourites(ids);
          const isSaved = ids.includes(tractorId);
          toast.success(
            isSaved
              ? language === "hi"
                ? "उपकरण सहेजा गया"
                : "Saved to favourites"
              : language === "hi"
              ? "सहेजे गए उपकरणों से हटाया गया"
              : "Removed from favourites"
          );
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "Unable to update saved equipment");
      }
    },
    [token, language]
  );

  const toggleCompare = useCallback(
    (tractorId) => {
      setCompareIds((prev) => {
        if (prev.includes(tractorId)) {
          const next = prev.filter((id) => id !== tractorId);
          localStorage.setItem("agri_compare", JSON.stringify(next));
          return next;
        }
        if (prev.length >= 3) {
          toast.error(language === "hi" ? "एक साथ अधिकतम 3 उपकरणों की तुलना कर सकते हैं" : "You can compare up to 3 equipment items at once");
          return prev;
        }
        const next = [...prev, tractorId];
        localStorage.setItem("agri_compare", JSON.stringify(next));
        toast.success(language === "hi" ? "तुलना सूची में जोड़ा गया" : "Added to comparison");
        return next;
      });
    },
    [language]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    localStorage.removeItem("agri_compare");
  }, []);

  const fetchUser = useCallback(async () => {
    setAuthLoading(true);
    try {
      const { data } = await axios.get("/api/user/data");
      if (data.success && data.user) {
        if (data.user.isSuspended || data.user.accountStatus === "Suspended") {
          clearLocalSession();
          const reason = data.user.suspensionReason ? ` Reason: ${data.user.suspensionReason}` : "";
          toast.error(`Account Suspended: Your account has been suspended.${reason}`, { duration: 6000 });
          navigate("/");
          return;
        }
        const userRole = normalizeRole(data.user.role);
        setUser({ ...data.user, role: userRole });
        const isOwnerRole = userRole === "owner";
        setIsOwner(isOwnerRole);
        localStorage.setItem("isOwner", String(isOwnerRole));
        fetchFavourites();
      } else {
        clearLocalSession();
      }
    } catch (error) {
      const isSuspended =
        error.response?.status === 403 &&
        (error.response?.data?.isSuspended || error.response?.data?.message?.toLowerCase().includes("suspend"));
      if (isSuspended) {
        clearLocalSession();
        const reason = error.response?.data?.suspensionReason ? ` Reason: ${error.response.data.suspensionReason}` : "";
        toast.error(`Account Suspended: ${error.response?.data?.message || "Access denied."}${reason}`, {
          duration: 6000,
        });
        navigate("/");
        return;
      }
      if (error.response?.status === 401) {
        clearLocalSession();
        return;
      }
    } finally {
      setAuthLoading(false);
    }
  }, [clearLocalSession, fetchFavourites, navigate]);

  // Global Axios Response Interceptor for token refresh & suspension
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const status = error.response?.status;
        const data = error.response?.data;
        const originalRequest = error.config || {};

        const isSuspended =
          status === 403 && (data?.isSuspended || data?.message?.toLowerCase().includes("suspend"));
        if (isSuspended) {
          clearLocalSession();
          const reason = data?.suspensionReason ? ` Reason: ${data.suspensionReason}` : "";
          toast.error(`Account Suspended: ${data?.message || "Access revoked by administrator."}${reason}`, {
            duration: 6000,
            id: "account-suspended",
          });
          navigate("/");
          return Promise.reject(error);
        }

        if (
          status === 401 &&
          !originalRequest._retry &&
          !originalRequest.url?.includes("/login") &&
          !originalRequest.url?.includes("/refresh-token") &&
          localStorage.getItem("token")
        ) {
          originalRequest._retry = true;
          try {
            if (!refreshPromiseRef.current) {
              refreshPromiseRef.current = axios.post("/api/user/refresh-token").finally(() => {
                refreshPromiseRef.current = null;
              });
            }
            const refreshRes = await refreshPromiseRef.current;
            if (refreshRes?.data?.success && refreshRes.data.token) {
              localStorage.setItem("token", refreshRes.data.token);
              setToken(refreshRes.data.token);
              setAuthToken(refreshRes.data.token);
              originalRequest.headers = originalRequest.headers || {};
              originalRequest.headers["Authorization"] = `Bearer ${refreshRes.data.token}`;
              return axios(originalRequest);
            }
          } catch {
            clearLocalSession();
          }
        }

        return Promise.reject(error);
      }
    );
    return () => axios.interceptors.response.eject(interceptor);
  }, [clearLocalSession, navigate]);

  const fetchTractors = useCallback(async () => {
    setTractorsLoading(true);
    try {
      const { data } = await axios.get("/api/user/tractors");
      if (data.success && Array.isArray(data.tractors)) {
        setTractors(data.tractors);
      }
    } catch {
      // Keep existing state if request fails
    } finally {
      setTractorsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await axios.post("/api/user/logout");
    } catch {
      // Ignore logout network errors and clear local app state anyway.
    }
    clearLocalSession();
    setAuthMode("login");
    toast.success(language === "hi" ? "आप सफलतापूर्वक लॉग आउट हो गए हैं" : "You have been logged out");
  }, [clearLocalSession, language]);

  const openAuthModal = useCallback((mode = "login") => {
    setAuthMode(mode);
    setShowLogin(true);
  }, []);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    setAuthToken(storedToken);
    setToken(storedToken);
    if (!storedToken) setAuthLoading(false);
    fetchTractors();
  }, [fetchTractors]);

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      fetchUser();
    } else {
      setAuthToken(null);
    }
  }, [token, fetchUser]);

  const value = {
    navigate,
    currency,
    apiBaseUrl: API_BASE_URL,
    axios,
    user,
    setUser,
    token,
    setToken,
    authLoading,
    isOwner,
    setIsOwner,
    fetchUser,
    showLogin,
    setShowLogin,
    authMode,
    setAuthMode,
    openAuthModal,
    logout,
    fetchTractors,
    tractors,
    tractorsLoading,
    setTractors,
    pickupDate,
    setPickupDate,
    returnDate,
    setReturnDate,
    favourites,
    toggleFavourite,
    compareIds,
    toggleCompare,
    clearCompare,
    language,
    setLanguage: changeLanguage,
    toggleLanguage,
    t,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => useContext(AppContext);
