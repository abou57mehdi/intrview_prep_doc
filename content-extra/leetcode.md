# LeetCode

Thinking patterns for the problems in my tracker — ordered like the NeetCode roadmap, easiest dependencies first. The goal is to **derive** each solution, not memorize it.

**How to use this tab:** turn on **Recall mode** — you see the problem, and you must reconstruct the reasoning (brute force → insight → why it's correct) before revealing. Rate yourself ✓ / ~ / ✗ per problem; fuzzy ones land in Review. Each problem links to Navi's video for when a pattern won't click.

---

# Two Pointers

**Reach for it when:** the input is sorted (or you may sort it), and you're looking for pairs / triplets / windows with some target property. Sorting is what buys you the right to *eliminate* candidates instead of checking them.

**The universal move:** two indices + one invariant. At every step you must be able to say *why* moving a pointer is safe — what class of candidates it discards forever. If you can't articulate that, you're guessing, and the interviewer will notice.

**Complexity signature:** O(n log n) from the sort, then O(n) or O(n²) for the scan — versus O(n²)/O(n³) brute force.

## 3Sum

**Problem:** Given an integer array, return all unique triplets `[a, b, c]` with `a + b + c = 0`. Example: `[-1,0,1,2,-1,-4]` → `[[-1,-1,2],[-1,0,1]]`. Up to 3000 elements — brute force O(n³) is 2.7×10¹⁰ operations, dead on arrival.

**Recognition signals:** "find k elements summing to a target" + "no duplicate answers" + n big enough to kill brute force → sort, fix one element, two-pointer the rest.

**Derive it:**

1. **Brute force:** three nested loops, O(n³). Say it out loud, then say what's wrong with it — the interviewer is waiting for exactly that.
2. **First cut:** fix the first number `a` → the problem collapses to 2Sum on the rest. A hash set gives O(n²) total, but deduplicating triplets with a hash set of lists is ugly.
3. **Key insight:** sort first. For fixed `i`, put `l = i+1`, `r = end`. If `nums[i]+nums[l]+nums[r]` is too small, *no element left of `l` can fix it* (they're all smaller) — so advance `l` with certainty. Too large → retreat `r`. Each step discards candidates with proof, which is why the inner search is O(n) instead of O(n²).
4. **Duplicates:** skip equal neighbors after committing a triplet (and skip equal anchors `nums[i] == nums[i-1]`), or you'll emit the same triplet multiple times.

**Say this out loud:** "I'll sort, fix one element, and run converging two pointers on the remainder — sorting is what lets me discard half the remaining candidates at every step with certainty."

**Traps:** forgetting `l < r`; recomputing the sum wrong after moving a pointer; skipping duplicates on only one side; skipping duplicate anchors with `nums[i] == nums[i+1]` instead of `nums[i-1]` (that one silently drops valid answers).

```python
def three_sum(nums):
    nums.sort()
    res = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue                      # step 4: skip duplicate anchors
        l, r = i + 1, len(nums) - 1
        while l < r:
            total = nums[i] + nums[l] + nums[r]
            if total < 0:
                l += 1                    # step 3: too small, only l can help
            elif total > 0:
                r -= 1
            else:
                res.append([nums[i], nums[l], nums[r]])
                while l < r and nums[l] == nums[l + 1]:
                    l += 1                # step 4: skip duplicate l values
                while l < r and nums[r] == nums[r - 1]:
                    r -= 1
                l += 1
                r -= 1
    return res
```

**This thinking reappears in:** 3Sum Closest, 4Sum, Two Sum II (sorted input), Container With Most Water.

[▶ NeetCode video](https://www.youtube.com/results?search_query=neetcode+3sum)

## Container With Most Water

**Problem:** `height[i]` is the height of a wall at position `i`. Pick two walls that, with the x-axis, hold the most water. Example: `[1,8,6,2,5,4,8,3,7]` → 49 (walls at index 1 and 8).

**Recognition signals:** "maximize area/volume formed by two positions" where area = `min(h[l], h[r]) × width` — a two-position optimization over an array → candidate for converging pointers.

**Derive it:**

1. **Brute force:** check every pair, O(n²). Correct, and the interviewer will ask you to beat it.
2. **Start wide:** place `l` at the left end, `r` at the right — maximum possible width. Any move can only shrink width, so a move must *increase the limiting height* to be worth it.
3. **Key insight:** the area is bottlenecked by the **shorter** wall. If you move the taller pointer inward, width shrinks AND the min can never exceed the shorter wall you kept — the area provably cannot improve. So the only move that can ever help is advancing the **shorter** side. That's a proof, not a heuristic, and it's what makes one O(n) pass sufficient.
4. Track the max area seen as you converge.

**Say this out loud:** "Area is limited by the shorter wall and by width. Moving the taller pointer can only lose — so at each step I advance the shorter side, and each step discards one candidate wall forever."

**Traps:** computing `max(h[l], h[r])` instead of `min`; moving both pointers at once (breaks the proof); thinking greedy needs DP justification — here the exchange argument *is* the justification.

```python
def max_area(height):
    l, r = 0, len(height) - 1
    best = 0
    while l < r:
        best = max(best, min(height[l], height[r]) * (r - l))
        if height[l] < height[r]:
            l += 1        # shorter wall limits us; only it can improve the min
        else:
            r -= 1
    return best
```

**This thinking reappears in:** Trapping Rain Water (same "the shorter side decides" instinct, applied per-position), 3Sum (converging pointers with a discard proof).

[▶ NeetCode video](https://www.youtube.com/results?search_query=neetcode+container+with+most+water)

## Sort Colors

**Problem:** Sort an array containing only 0s, 1s and 2s in place, in one pass, O(1) extra space. Example: `[2,0,2,1,1,0]` → `[0,0,1,1,2,2]`. (This is the Dutch National Flag problem.)

**Recognition signals:** "sort in one pass / O(1) space" + tiny number of distinct values → don't sort, *partition*. Counting sort (two passes) is the warm-up answer; one pass means maintaining regions as you scan.

**Derive it:**

1. **Warm-up:** count 0s/1s/2s, rewrite the array. Two passes, trivially correct — mention it, then note the one-pass requirement.
2. **Reframe:** scanning left to right, maintain three regions: `[0, low)` holds 0s, `[low, mid)` holds 1s, `(high, n)` holds 2s. Everything between `mid` and `high` is unexplored.
3. **Key insight:** look at `nums[mid]`:
   - It's a **1** → it belongs exactly where it is; extend the 1-region: `mid += 1`.
   - It's a **0** → swap it with `nums[low]`. The value at `low` was a 1 (or mid == low), so after the swap the 1-region is still correct: `low += 1, mid += 1`.
   - It's a **2** → swap it with `nums[high]`, shrink `high`. **Do not advance `mid`** — the element just swapped in from the right is unexplored and must be examined.
4. Loop while `mid <= high`. One pass, three pointers, invariant restored at every step.

**Say this out loud:** "I'll maintain sorted regions for 0s and 2s on the two ends and grow them as I scan — the only subtlety is that a 2 swapped in from the right still needs examining, so mid stays put."

**Traps:** advancing `mid` after the 2-swap (classic bug — leaves 2s in the middle); using `mid < high` instead of `mid <= high`; off-by-one on the region boundaries.

```python
def sort_colors(nums):
    low, mid, high = 0, 0, len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1
            mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:  # nums[mid] == 2
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1     # do NOT advance mid: swapped-in value is unexamined
```

**This thinking reappears in:** 3-way partitioning in quicksort, Move Zeroes, partitioning steps in Quickselect.

[▶ NeetCode video](https://www.youtube.com/results?search_query=neetcode+sort+colors)

## Remove Nth Node From End of List

**Problem:** Given the head of a singly linked list, remove the nth node from the end and return the head. One pass. Example: `[1,2,3,4,5], n=2` → `[1,2,3,5]`.

**Recognition signals:** "nth from the **end**" in a singly linked list (no back pointers) + "one pass" → you can't count length first, so create a fixed **gap** between two pointers.

**Derive it:**

1. **Two passes:** walk once to get length L, walk again to index `L - n`. Correct, but the problem says one pass — and interviews love this constraint because it forces the gap idea.
2. **Key insight:** if `fast` is exactly `n` steps ahead of `slow`, then when `fast` falls off the end, `slow` is exactly `n` from the end. The gap *is* the "from the end" counting, done in one traversal.
3. **Precision matters:** to *remove* a node you need the pointer **before** it. So stop when `fast.next` is null — then `slow` sits just before the target.
4. **Edge case:** removing the head (`n == length`) means there is no node before the target. Fix it structurally with a **dummy node** in front of the list — then "remove the head" becomes an ordinary case and the code has zero special-casing.

**Say this out loud:** "A dummy head plus two pointers n apart: advance fast n steps to open the gap, then move both until fast hits the end — slow lands right before the node to remove."

**Traps:** landing `slow` ON the target instead of before it (off-by-one on when to stop); forgetting the dummy and special-casing head removal; moving both pointers during the initial gap-building.

```python
def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)   # step 4: dummy makes "remove the head" ordinary
    fast = slow = dummy
    for _ in range(n):
        fast = fast.next        # step 2: open a gap of n
    while fast.next:
        fast = fast.next
        slow = slow.next
    slow.next = slow.next.next  # step 3: slow is just before the target
    return dummy.next
```

**This thinking reappears in:** Middle of the Linked List, Linked List Cycle (fast/slow with a different gap behavior), kth-from-end of anything streamed.

[▶ NeetCode video](https://www.youtube.com/results?search_query=neetcode+remove+nth+node+from+end+of+list)
