# Bugfix Spec: <bug-name>

## 1. Problem and Root Cause Analysis (RCA)
- **Current Behavior:** What is happening incorrectly.
- **Expected Behavior:** What should happen according to the rules.
- **Root Cause:** Exact file, function or flow where the failure originates.

## 2. Unchanged Behavior (Preservation / Zero Regression)
- What must NOT change in the system after the fix.
- Neighboring flows that keep working identically.

## 3. Proposed Technical Fix
- Code-level changes needed to resolve the failure.
- Add a regression test proving the bug before the fix and the correction after.
