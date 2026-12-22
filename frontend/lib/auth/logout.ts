export function logout() {
    // Remove the authentication token.
    localStorage.removeItem("accessToken");

    // Redirect the user to the login page.
    window.location.href = "/login";
}