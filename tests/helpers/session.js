// tests/helpers/session.js
export const session = { userId: null };

export function signIn(user) {
    session.userId = user.id;
}

export function signOut() {
    session.userId = null;
}
