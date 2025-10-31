import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { IGNORE_EVENTS_KEY } from "../utils/mixpanel";

export const RememberMePage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem(IGNORE_EVENTS_KEY, "true");
    navigate("/");
  }, [navigate]);

  return null;
};
