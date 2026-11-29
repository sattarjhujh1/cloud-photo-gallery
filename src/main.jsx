
import React from "react";
import ReactDOM from "react-dom/client";
import { AuthProvider } from "react-oidc-context";
import App from "./App";
import "./index.css";

const cognitoAuthConfig = {
  authority:
    "https://cognito-idp.eu-north-1.amazonaws.com/eu-north-1_HJQ1HUcVy",
  client_id: "7m4o01kj9nd79rmf86r1dtvrrf",
  redirect_uri: "https://main.doh5fcvronk3o.amplifyapp.com",
  response_type: "code",
  scope: "openid email profile",
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider {...cognitoAuthConfig}>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
