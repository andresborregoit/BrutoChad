# BrutoChad Robustness Guide

## Console Log Interpretation

Current Expo notification logs mean:

- Android remote push notifications are not fully testable in Expo Go on SDK 53+.
- Use a development build for remote push behavior.
- `shouldShowAlert` is deprecated; use `shouldShowBanner` and `shouldShowList`.

Treat warnings as maintenance debt. If a warning appears after an SDK upgrade, fix the API usage and add a regression test when possible.

## Recommended Quality Gates

Before merging or handing work back:

```bash
npm test
```

For app runtime validation:

```bash
npx expo start --clear
```

For physical-device testing through tunnel:

```bash
npm run tunnel
```

For Android push notifications, validate in a development build instead of Expo Go.

## Test Coverage Priorities

Add tests in this order:

1. Pure service behavior: notifications, API clients, storage helpers.
2. Auth lifecycle: loading state, logged-out state, logged-in state.
3. Critical screen interactions: login submit, routine changes, profile actions.
4. Navigation smoke tests: app renders the expected initial route for auth states.

## Dependency Rules

- Prefer `npx expo install <package>` for Expo-managed native packages.
- Keep Expo SDK, React, React Native, and `jest-expo` versions aligned.
- Avoid adding native libraries casually. If a dependency requires custom native code, plan a development build.
- Investigate peer conflicts. For this project, `@react-navigation/drawer` can require `react-native-reanimated`; either install and configure the required native packages or remove the drawer dependency if unused.

## Release Readiness

Before treating the app as production-ready:

- Add an EAS/development-build path for notification testing.
- Move secrets and API keys out of committed source when they are real production credentials.
- Add error UI for Firebase/API failures.
- Add loading and empty states for every remote-data screen.
- Keep `npm audit` findings visible and triage them before release.
