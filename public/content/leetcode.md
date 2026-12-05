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

---

# Sliding Window

**Reach for it when:** the answer is a **contiguous** subarray/substring and there's a constraint to maintain ("all unique", "at most K distinct", "sum ≥ target", "anagram of X"). Contiguity + a constraint you can check incrementally = window.

**The universal move:** `r` grows the window one element at a time; `l` shrinks it only while the invariant is broken. The whole trick is that **both pointers only ever move forward** — each element enters and leaves the window once, so what looks like a nested loop is O(n).

**Complexity signature:** O(n) time, O(1)–O(k) space (a count map). If your "window" solution can move `l` backward, it's not a window.

## Longest Substring Without Repeating Characters

**Problem:** Length of the longest substring with all distinct characters. `"abcabcbb"` → 3 (`"abc"`). `"abba"` → 2.

**Recognition signals:** "longest substring such that ⟨constraint⟩" — constraint checkable per character → window, not brute force.

**Derive it:**

1. **Brute force:** all O(n²) substrings, check uniqueness each time O(n) → O(n³). Even with early exit, O(n²).
2. **Key insight:** if the window `[l..r]` is valid and I add `s[r+1]`, the *only* possible conflict is that one character. No need to recheck the whole window — just ask "have I seen this char inside the current window?"
3. Store **last seen index** per char in a hash map. On a repeat at index `i`, jump `l` straight to `lastSeen[c] + 1` — no step-by-step shrinking.
4. **Subtlety:** the map can hold stale indices from before `l`. Always take `l = max(l, lastSeen[c] + 1)` — that's what `"abba"` catches (when you reach the second `a`, the map's `b` is stale).

**Say this out loud:** "Window with a last-seen-index map: the left pointer only moves forward, jumping past the previous occurrence of a repeated char — each character is visited once, so O(n)."

**Traps:** forgetting the `max(l, ...)` guard (stale indices); shrinking one step at a time with a set (correct but O(n·charset) — the jump is cleaner); off-by-one in the length (`r - l + 1`).

```python
def length_of_longest_substring(s):
    last = {}                 # char -> most recent index
    l = best = 0
    for r, c in enumerate(s):
        if c in last and last[c] >= l:
            l = last[c] + 1   # jump past the previous occurrence (stale-safe)
        last[c] = r
        best = max(best, r - l + 1)
    return best
```

**This thinking reappears in:** Minimum Window Substring, Permutation in String, Fruit Into Baskets (at most 2 distinct).

[▶ NeetCode video](https://www.youtube.com/results?search_query=neetcode+longest+substring+without+repeating)

## Permutation in String

**Problem:** Return true if any substring of `s2` is a permutation of `s1`. `s1 = "ab", s2 = "eidbaooo"` → true (`"ba"`).

**Recognition signals:** "is a permutation/anagram of X hidden in Y" → anagrams have equal length → **fixed-size window** of `len(s1)` + frequency comparison.

**Derive it:**

1. **Brute force:** for every substring of `s2` with length `len(s1)`, count its chars and compare → O(n · m). The repeated re-counting is the waste.
2. **Key insight:** sliding the window by one changes exactly **two** characters — one leaves, one enters. Updating two counts is O(1); recounting the whole window is O(m). Incremental updates kill the inner loop.
3. Comparing two count arrays of 26 letters is O(26) = O(1) here. (Optional flex: maintain a `matches` counter of how many letters currently have equal counts — O(1) per step even for large alphabets.)

**Say this out loud:** "Fixed-size window with a frequency map: slide by one, decrement the char that leaves, increment the char that enters, compare — O(n) total."

**Traps:** comparing the whole map on a large alphabet (fine for 26 letters, mention the `matches` counter for the general case); forgetting to remove zero-count keys if you compare map sizes; window bounds off-by-one at the start.

```python
def check_inclusion(s1, s2):
    if len(s1) > len(s2):
        return False
    need = [0] * 26
    have = [0] * 26
    for c in s1:
        need[ord(c) - 97] += 1
    for i, c in enumerate(s2):
        have[ord(c) - 97] += 1              # char enters
        if i >= len(s1):
            have[ord(s2[i - len(s1)]) - 97] -= 1   # char leaves
        if have == need:
            return True
    return False
```

**This thinking reappears in:** Find All Anagrams in a String (same window, collect indices), Minimum Window Substring (variable-size version).

[▶ NeetCode video](https://www.youtube.com/results?search_query=neetcode+permutation+in+string)

## Longest Repeating Character Replacement

**Problem:** You may replace at most `k` characters. Longest substring you can make of a single repeated character. `s = "AABABBA", k = 1` → 4.

**Recognition signals:** "at most k changes/mistakes/violations allowed" over a substring → window where the constraint is expressed as a cost: `cost = window_length − max_char_frequency ≤ k`.

**Derive it:**

1. **Brute force:** all windows, compute the replacement cost of each → O(n²).
2. **Reframe the constraint:** to make a window uniform you must replace everything except its most frequent char — so the cost is `len(window) − maxfreq`. The window is valid iff `cost ≤ k`. You never need to know *which* char to replace.
3. **Key insight:** grow `r`, keep running char counts and `maxfreq`. While invalid, shrink `l`. Each pointer moves only forward → O(n).
4. **Elegant shortcut:** never decrease `maxfreq` when shrinking. The window size may then be "wrong", but it can never *exceed* the true best answer — and we only care about the maximum, so the lazy version stays correct. (Say this trade-off out loud; it shows real understanding.)

**Say this out loud:** "The cost of fixing a window is its length minus its most frequent char's count. I keep that cost ≤ k while growing the right edge, and shrink the left when it breaks."

**Traps:** trying to track *which* character is dominant (unnecessary — the max count is enough); recomputing maxfreq by scanning the map on every shrink (the lazy max avoids it); answering with the final window instead of the max seen.

```python
def character_replacement(s, k):
    count = {}
    l = best = maxf = 0
    for r, c in enumerate(s):
        count[c] = count.get(c, 0) + 1
        maxf = max(maxf, count[c])       # lazy: never decreases
        while (r - l + 1) - maxf > k:    # cost exceeds budget
            count[s[l]] -= 1
            l += 1
        best = max(best, r - l + 1)
    return best
```

**This thinking reappears in:** any "at most K violations" window (Fruit Into Baskets, Longest Subarray of 1s After Deleting One Element).

[▶ NeetCode video](https://www.youtube.com/results?search_query=neetcode+longest+repeating+character+replacement)

## Minimum Size Subarray Sum

**Problem:** Smallest length of a contiguous subarray with sum ≥ `target` (all numbers **positive**); 0 if impossible. `target = 7, nums = [2,3,1,2,4,3]` → 2 (`[4,3]`).

**Recognition signals:** "minimum length subarray with sum ≥ target" + **positive numbers** → the sum is monotonic in window growth, which is exactly what makes a shrinkable window valid.

**Derive it:**

1. **Brute force:** all O(n²) subarrays with running sums.
2. **Key insight — and its precondition:** because all values are positive, growing the window can only *increase* the sum, and shrinking from the left can only *decrease* it. So once `[l..r]` reaches the target, every leftward shrink is progress toward the minimum — no need to ever revisit. **This monotonicity dies with negative numbers** — say so; it's the question behind the question.
3. Grow `r` accumulating the sum; while `sum ≥ target`, record length and advance `l`.

**Say this out loud:** "Positivity makes the sum monotonic in both directions of movement, so both pointers only move forward — O(n). With negatives I'd switch to prefix sums with a monotonic deque."

**Traps:** using this pattern on arrays with negatives (wrong answers, silently); forgetting the "no valid subarray → 0" case; off-by-one on length when shrinking.

```python
def min_sub_array_len(target, nums):
    l = 0
    total = 0
    best = float("inf")
    for r, x in enumerate(nums):
        total += x
        while total >= target:
            best = min(best, r - l + 1)
            total -= nums[l]
            l += 1
    return 0 if best == float("inf") else best
```

**This thinking reappears in:** Minimum Window Substring (same shrink-when-valid rhythm with a count constraint), Sliding Window Maximum (the deque idea for the negatives case).

[▶ NeetCode video](https://www.youtube.com/results?search_query=neetcode+minimum+size+subarray+sum)

---

# HashMap / Prefix Sum

**Reach for it when:** the question is "how many / does there exist" over **pairs or subarrays** — especially with negatives, where windows die. A hash map converts "search the past" into an O(1) lookup; prefix sums convert "sum of any range" into one subtraction.

**The universal move — complement thinking:** while scanning at position `i`, ask *"what value would I need to have already seen for the answer to include `i`?"* Store what you've seen (`value → count/index`) and look up the complement. Two Sum is the atom: need `target − x`.

**Complexity signature:** O(n) time, O(n) space — trading memory for a second pass you never make.

## Subarray Sum Equals K

**Problem:** Count contiguous subarrays whose sum equals `k`. Numbers can be **negative**. `nums = [1,1,1], k = 2` → 2.

**Recognition signals:** "count subarrays with exact sum" + negatives allowed → sliding window is dead (no monotonicity) → prefix sum + hash map. Negatives in the constraints are the tell.

**Derive it:**

1. **Brute force:** all pairs `(i, j)`, sum each range → O(n³), or O(n²) with running sums.
2. **Prefix sums:** `pre[j] − pre[i-1]` is the sum of `(i..j]` in O(1). Now the question becomes: for each `j`, how many earlier prefixes equal `pre[j] − k`?
3. **Key insight — complement thinking again:** you don't need the earlier indices, just **how many times each prefix value occurred**. Running hash map `prefix_value → count`, add `map[pre − k]` to the answer at every step.
4. **Seed the map with `{0: 1}`** — the empty prefix. Without it, subarrays starting at index 0 are never counted.
5. Update order matters: query the map **before** adding the current prefix, or a prefix matches itself.

**Say this out loud:** "Sum of a range = difference of two prefixes. So at each position I count how many earlier prefixes equal current − k. Hash map of prefix counts, seeded with the empty prefix."

**Traps:** forgetting `{0: 1}`; counting after inserting (self-match); storing indices when only counts are needed.

```python
def subarray_sum(nums, k):
    seen = {0: 1}          # empty prefix
    pre = 0
    ans = 0
    for x in nums:
        pre += x
        ans += seen.get(pre - k, 0)   # earlier prefixes that close the sum to k
        seen[pre] = seen.get(pre, 0) + 1
    return ans
```

**This thinking reappears in:** Continuous Subarray Sum (same idea in mod space), Path Sum III (prefix sums on a tree), Two Sum (the atom of complement thinking).

[▶ NeetCode video](https://www.youtube.com/results?search_query=neetcode+subarray+sum+equals+k)

## Continuous Subarray Sum

**Problem:** Is there a contiguous subarray of length ≥ 2 whose sum is a multiple of `k`? `nums = [23,2,4,6,7], k = 6` → true (`[2,4]`).

**Recognition signals:** "multiple of k" + subarray → immediately think **mod k**. `(pre[j] − pre[i]) % k == 0` ⟺ `pre[j] % k == pre[i] % k` — equal remainders, not equal sums.

**Derive it:**

1. **Brute force:** all ranges, check `(sum % k == 0)` → O(n²).
2. **Key insight:** work entirely in mod-k space. A range is a multiple of k exactly when its endpoints have the **same prefix remainder**. So store `remainder → first index seen`; a repeat remainder means a valid range.
3. **The length ≥ 2 condition** is why you store the *first* index of each remainder and require distance ≥ 2 — the current element alone (remainder repeated immediately) doesn't count.
4. Early exit: if a valid range exists you'll usually find it fast — and if the map fills with all k remainders, pigeonhole guarantees an answer.

**Say this out loud:** "Mod-k prefix sums: a subarray sums to a multiple of k iff two prefix remainders are equal. Map remainder to first index, and require the range to span at least two elements."

**Traps:** ignoring the length ≥ 2 constraint; forgetting the `remainder 0 → index -1` seed (a prefix that is itself a multiple of k); in other languages, negative mod — Python's `%` is always non-negative, mention it if asked.

```python
def check_subarray_sum(nums, k):
    first = {0: -1}        # remainder -> first index (seed: empty prefix)
    pre = 0
    for i, x in enumerate(nums):
        pre = (pre + x) % k
        if pre in first:
            if i - first[pre] >= 2:      # length >= 2
                return True
        else:
            first[pre] = i               # keep the FIRST occurrence
    return False
```

**This thinking reappears in:** Subarray Sums Divisible by K (count instead of exists), Subarray Sum Equals K (same skeleton without mod).

[▶ NeetCode video](https://www.youtube.com/results?search_query=neetcode+continuous+subarray+sum)

## Group Anagrams

**Problem:** Group strings that are anagrams of each other. `["eat","tea","tan","ate","nat","bat"]` → `[["eat","tea","ate"],["tan","nat"],["bat"]]`.

**Recognition signals:** "group by equivalence under rearrangement" → find a **canonical key** such that equivalent items map to the same key. This is a hashing problem wearing a strings costume.

**Derive it:**

1. **Brute force:** compare every pair for anagram-ness → O(n² · L). Comparing is the wrong direction — you want to *bucket*.
2. **Key insight:** anagrams share an invariant. Two candidates for the canonical key: the **sorted string** (`"eat" → "aet"`) or the **character-count tuple** (`(1,0,0,...,1,...)` for 26 letters). Either way: map `key → list of originals`.
3. **Trade-off to voice:** sorted key costs O(L log L) per word; count key costs O(L) but needs a fixed alphabet. For interview scale, sorted is fine — say both.

**Say this out loud:** "Anagrams are identical up to reordering, so I hash each word by a reorder-invariant key — its sorted letters — and bucket. One pass over the words."

**Traps:** using the original string as key; building the count key as a string with ambiguous boundaries (`"1"+"11"` vs `"11"+"1"` — use a tuple or delimiters); over-engineering when sorted keys suffice.

```python
def group_anagrams(strs):
    groups = {}
    for w in strs:
        key = "".join(sorted(w))       # reorder-invariant signature
        groups.setdefault(key, []).append(w)
    return list(groups.values())
```

**This thinking reappears in:** Valid Anagram (the pairwise version), Find All Anagrams (key + sliding window), any "group by equivalence class" design question.

[▶ NeetCode video](https://www.youtube.com/results?search_query=neetcode+group+anagrams)

## Top K Frequent Elements

**Problem:** Return the `k` most frequent elements. `nums = [1,1,1,2,2,3], k = 2` → `[1,2]`. Better than O(n log n) is expected.

**Recognition signals:** "top k by frequency" → two sub-problems stapled together: **count** (hash map) then **select** (heap / bucket). The follow-up "better than sorting?" is guaranteed.

**Derive it:**

1. **Baseline:** count frequencies, sort by count, take k → O(n log n). State it, then beat it.
2. **Heap route:** maintain a min-heap of size k over (freq, value) pairs — evict the smallest when it overflows. O(n log k), and it's the answer that generalizes to **streams** (data you can't sort). Say this — it signals design sense.
3. **Bucket route (the O(n) trick):** a frequency can never exceed `n`, so use an **array indexed by frequency** as buckets, dump values in, then read buckets from the top down until you have k. O(n) because the "sort" is bounded by a known range.
4. **When each wins:** heap for streams / huge n with small k; buckets when everything fits in memory.

**Say this out loud:** "Count with a map, then select: heap of size k for O(n log k) — which also works on streams — or frequency buckets for O(n), since no frequency can exceed n."

**Traps:** heap of size n instead of k (works, but misses the point); sorting the whole map (the thing you were asked to beat); in bucket sort, forgetting multiple values can share one frequency bucket.

```python
def top_k_frequent(nums, k):
    freq = {}
    for x in nums:
        freq[x] = freq.get(x, 0) + 1
    buckets = [[] for _ in range(len(nums) + 1)]   # index = frequency
    for x, f in freq.items():
        buckets[f].append(x)
    ans = []
    for f in range(len(nums), 0, -1):              # read from most frequent down
        ans.extend(buckets[f])
        if len(ans) >= k:
            return ans[:k]
```

**This thinking reappears in:** Kth Largest Element (heap of size k), Task Scheduler (frequency drives the schedule), Sort Characters By Frequency (same bucket trick).

[▶ NeetCode video](https://www.youtube.com/results?search_query=neetcode+top+k+frequent+elements)
