---
name: brutochad-react-native
description: Project-specific Expo React Native guidance for BrutoChad. Use when modifying, debugging, testing, hardening, or reviewing this app, especially work involving Expo SDK 54, React Native 0.81, Firebase auth, React Navigation, expo-notifications, app robustness, npm scripts, Jest, or mobile release readiness.
---

# BrutoChad React Native

## Operating Model

Treat this as an Expo SDK 54 app, not a generic React Native app. Prefer Expo-compatible packages and check version compatibility before adding native dependencies.

Before changes:

1. Inspect `package.json`, `app.json`, `App.js`, and the touched files under `src/`.
2. Check current console logs and dependency warnings.
3. Preserve the app's existing structure: `src/screens`, `src/navigation`, `src/context`, `src/services`, and `src/theme`.

After changes:

1. Run `npm test`.
2. For UI or navigation changes, also run `npx expo start --clear` or `npm run tunnel` and report anything that requires device validation.
3. Keep dependency changes pinned to Expo-compatible versions.

## Project Facts

- App entry: `App.js`.
- Expo config: `app.json`.
- Main navigation: `src/navigation/AppNavigator.js`.
- Auth state: `src/context/AuthContext.js`, backed by Firebase auth.
- Notifications: `src/services/notifications.js`.
- Tests: Jest with `jest-expo`; use `npm test`.

## Notifications

Do not rely on Expo Go for Android remote push notification validation. Expo SDK 53+ removed Android remote push support from Expo Go for `expo-notifications`; use a development build for real push-notification testing.

For local notification display handlers in SDK 54, use:

```js
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
```

Do not reintroduce deprecated `shouldShowAlert`.

## Testing

Use focused tests near the behavior being changed:

- Services: mock native/Expo modules and assert calls.
- Auth: mock Firebase auth and verify loading/user states.
- Screens: use `@testing-library/react-native` for visible text, buttons, and callbacks.
- Navigation: prefer smoke tests for renderability and focused tests for screen behavior.

Run:

```bash
npm test
```

Use watch mode during iteration:

```bash
npm run test:watch
```

When a dependency install fails with peer conflicts, diagnose the root package first. Do not default to `--force`. `--legacy-peer-deps` is acceptable only when documenting the conflict and verifying the app still runs.

## Robustness Checklist

For every meaningful app change, check:

- Console warnings: fix deprecations, not just runtime errors.
- Native support: confirm whether the feature works in Expo Go or requires a development build.
- Dependency health: avoid adding packages that require native setup unless the project is ready for dev builds/EAS.
- Error paths: handle denied permissions, missing network, failed Firebase calls, and empty API responses.
- State lifetime: avoid assuming auth, storage, or network data is immediately available.
- Tests: add or update tests for any service, auth, notification, or critical UI behavior.

Read `references/robustness-guide.md` when the user asks for long-term quality, release readiness, or a broader hardening plan.
