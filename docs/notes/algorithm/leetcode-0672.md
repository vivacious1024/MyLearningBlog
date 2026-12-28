---
title: "LeetCode 672 · 灯泡开关 Ⅱ：从暴力搜索到状态压缩"
description: "利用反转操作的奇偶性、二进制枚举、集合去重与周期性，将指数级问题化为常数复杂度。"
tags:
  - 算法题解
  - 枚举
  - 位运算
  - 状态压缩
  - C++
---

<script setup>
import { withBase } from 'vitepress'
</script>

# LeetCode 672. 灯泡开关 Ⅱ

- 难度：中等
- 语言：C++17
- 题目：[灯泡开关 Ⅱ](https://leetcode.cn/problems/bulb-switcher-ii/)
- 核心知识：奇偶性、异或、枚举、集合去重、周期性

## 1. 题目描述

房间中有 `n` 只编号为 1 到 `n` 的灯泡，初始全部打开。四个开关分别具有以下功能：

| 开关 | 反转范围 |
| --- | --- |
| 1 | 全部灯泡 |
| 2 | 偶数编号：2、4、6…… |
| 3 | 奇数编号：1、3、5…… |
| 4 | 编号满足 $j=3k+1$，即 1、4、7、10……（$k\ge 0$） |

恰好按压开关 `presses` 次，每一次都可以任选一个开关。求最终可能出现的**不同灯泡状态数量**。

数据范围：`1 <= n <= 1000`，`0 <= presses <= 1000`。

| 输入 n, presses | 输出 | 可能状态（1 表示开，0 表示关） |
| --- | --- | --- |
| 1, 1 | 2 | 0、1 |
| 2, 1 | 3 | 00、10、01 |
| 3, 1 | 4 | 000、101、010、011 |
| 3, 0 | 1 | 111 |

注意：要求的是**恰好**按压指定次数，而不是最多按压；统计的是状态数量，而不是操作方案数量。

### 交互实验：四个开关

试着连续按两次同一个开关，再观察交换操作顺序的效果。

<iframe :src="withBase('/demos/leetcode/leetcode-0672-interactive.html#switches')" sandbox="allow-scripts" title="灯泡开关模拟器" width="100%" height="580" style="border:0;border-radius:12px;" loading="lazy"></iframe>

<a :href="withBase('/demos/leetcode/leetcode-0672-interactive.html#switches')">单独打开此交互演示</a>

## 2. 从暴力搜索入手

每次按压都有 4 种选择，按压 $p$ 次的操作序列一共有 $4^p$ 种。例如：

```text
初始状态
 ├─ 按开关 1
 │   ├─ 按开关 1
 │   ├─ 按开关 2
 │   ├─ 按开关 3
 │   └─ 按开关 4
 ├─ 按开关 2 ...
 ├─ 按开关 3 ...
 └─ 按开关 4 ...
```

| presses | 操作序列数 |
| ---: | ---: |
| 1 | 4 |
| 2 | 16 |
| 5 | 1,024 |
| 10 | 1,048,576 |
| 20 | 1,099,511,627,776 |

直接 DFS，每次模拟反转并在叶子处去重，时间复杂度为 $O(n\cdot4^p)$（假设使用哈希集合进行状态去重，或利用本题最终状态数的常数上界）。当 $p=1000$ 时显然不可行。

真正的问题在于：许多不同的操作序列会产生同一个结果。

## 3. 第一个突破：奇偶性

反转两次等于没有反转。

| 某开关按压次数 | 等效效果 |
| ---: | --- |
| 0 | 不变 |
| 1 | 反转 |
| 2 | 不变 |
| 3 | 反转 |
| 4 | 不变 |

可以用异或运算表示反转：

```cpp
int state = 1;
state ^= 1; // 0
state ^= 1; // 1
```

对于 0 或 1，异或 1 就是反转，异或 0 则保持不变。异或满足交换律、结合律，而且 $x\oplus1\oplus1=x$，因此操作顺序不会改变最终状态。

例如操作序列：

```text
1 → 2 → 1 → 3 → 2
```

四个开关实际次数是 (2, 2, 1, 0)，等效次数为 (0, 0, 1, 0)，所以最终效果仅相当于按一次开关 3。

设 `a,b,c,d` 分别表示四个开关按压次数的奇偶性：

- 0：按压偶数次；
- 1：按压奇数次。

这四个变量各只有两个可能值，因此组合总数只有 $2^4=16$。不论 presses 有多大，都只需要枚举这 16 种等效组合。

## 4. 第二个突破：如何满足恰好 presses 次？

设 `cnt = a + b + c + d`，它代表产生当前等效组合的最少按压次数。

例如 `presses = 3`，组合 `1000` 的最少按压次数为 1。我们可以额外按两次同一开关：

```text
1 → 2 → 2
```

最终状态不变，却恰好按了三次。

因此，合法组合必须满足：

1. `cnt <= presses`：至少需要的按压次数不能超过规定次数。
2. `(presses - cnt) % 2 == 0`：剩余次数必须为偶数，才能两两抵消。

必要性：每个开关实际次数必为其奇偶位加上某个非负偶数，总次数因此为 `cnt + 2k`。

充分性：先按一次所有奇偶位为 1 的开关，再任意选一个开关按剩余的偶数次即可。

```cpp
if (cnt > presses || (presses - cnt) % 2 != 0) {
    continue;
}
```

### 交互实验：16 种组合的合法性

<iframe :src="withBase('/demos/leetcode/leetcode-0672-interactive.html#parity')" sandbox="allow-scripts" title="奇偶性与合法组合枚举" width="100%" height="560" style="border:0;border-radius:12px;" loading="lazy"></iframe>

<a :href="withBase('/demos/leetcode/leetcode-0672-interactive.html#parity')">单独打开此交互演示</a>

特别注意：合法组合数量不一定等于不同灯泡状态数量，还需要去重。

## 5. 解法一：四层循环 + 字符串 + set

### 5.1 枚举开关状态

四个变量各自只能取 0 和 1，所以四层循环一共执行 16 组，并不是 $O(n^4)$。

### 5.2 计算灯泡状态

初始为 1，逐个判断开关是否影响编号为 `j` 的灯泡：

```cpp
int state = 1;
if (a) state ^= 1;
if (b && j % 2 == 0) state ^= 1;
if (c && j % 2 == 1) state ^= 1;
if (d && j % 3 == 1) state ^= 1;
```

注意灯泡编号从 1 开始，不是 0。

使用 `char('0' + state)` 将整数 0 或 1 转换成字符 '0' 或 '1'，并追加到字符串。最终一个字符串就代表整个房间的状态。

### 5.3 用 set 去重

```cpp
set<string> states;
states.insert("111");
states.insert("000");
states.insert("111");
cout << states.size(); // 2
```

`set` 会自动去掉重复元素。不同开关组合可能产生相同的灯泡状态，所以不能直接返回合法组合数。

### 5.4 完整 C++17 代码

```cpp
#include <set>
#include <string>
using namespace std;

class Solution {
public:
    int flipLights(int n, int presses) {
        set<string> states;

        for (int a = 0; a <= 1; a++) {
            for (int b = 0; b <= 1; b++) {
                for (int c = 0; c <= 1; c++) {
                    for (int d = 0; d <= 1; d++) {
                        int cnt = a + b + c + d;

                        if (cnt > presses ||
                            (presses - cnt) % 2 != 0) {
                            continue;
                        }

                        string s;
                        for (int j = 1; j <= n; j++) {
                            int state = 1;
                            if (a) state ^= 1;
                            if (b && j % 2 == 0) state ^= 1;
                            if (c && j % 2 == 1) state ^= 1;
                            if (d && j % 3 == 1) state ^= 1;
                            s += char('0' + state);
                        }
                        states.insert(s);
                    }
                }
            }
        }
        return static_cast<int>(states.size());
    }
};
```

### 5.5 样例：n = 2，presses = 1

| a b c d | 实际效果 | 灯泡状态 | 插入 set |
| --- | --- | --- | --- |
| 0001 | 开关 4 | 01 | 新状态 |
| 0010 | 开关 3 | 01 | 重复 |
| 0100 | 开关 2 | 10 | 新状态 |
| 1000 | 开关 1 | 00 | 新状态 |

最终集合为 `{00, 01, 10}`，返回 3。

### 5.6 复杂度

最多 16 个组合，每个计算长度为 n 的状态字符串。集合最多保存常数个字符串，每次比较最多 $O(n)$，故：

- 时间复杂度：$O(n)$。
- 空间复杂度：$O(n)$。

## 6. 第三个突破：周期性

开关的控制规则周而复始。

| 开关 | 周期 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 2 | 2 | · | ✓ | · | ✓ | · | ✓ | · | ✓ | · | ✓ | · | ✓ |
| 3 | 2 | ✓ | · | ✓ | · | ✓ | · | ✓ | · | ✓ | · | ✓ | · |
| 4 | 3 | ✓ | · | · | ✓ | · | · | ✓ | · | · | ✓ | · | · |

这些周期的最小公倍数为 $\operatorname{lcm}(1,2,2,3)=6$。由于初始灯泡相同，编号相差 6 的灯泡永远处于相同状态。所以仅需前 6 个灯泡就能推断所有其他灯泡。

例如，前 6 个灯泡状态若为 `101100`，后续状态必依此周期重复。

```cpp
n = min(n, 6);
```

当 n 小于 6 时不能强行扩大灯泡数量，否则会引入原题中不存在的状态。

<iframe :src="withBase('/demos/leetcode/leetcode-0672-interactive.html#period')" sandbox="allow-scripts" title="灯泡周期性可视化" width="100%" height="510" style="border:0;border-radius:12px;" loading="lazy"></iframe>

<a :href="withBase('/demos/leetcode/leetcode-0672-interactive.html#period')">单独打开此交互演示</a>

## 7. 解法二：二进制枚举 + 周期优化

把四个奇偶位保存为一个四位整数 `mask`：

```text
mask = 13 = 1101（二进制）
             abcd
```

```cpp
int a = (mask >> 3) & 1;
int b = (mask >> 2) & 1;
int c = (mask >> 1) & 1;
int d = mask & 1;
```

右移将目标位移动到最低位，再与 1 按位与，得到该位的值。例如 13 右移两位是 3（二进制 0011），再与 1 得 1。

`mask` 从 0 到 15 正好遍历所有四位二进制数，也就遍历所有开关奇偶组合。这里约定从左到右分别是开关 1、2、3、4。

<iframe :src="withBase('/demos/leetcode/leetcode-0672-interactive.html#mask')" sandbox="allow-scripts" title="四位 mask 二进制枚举" width="100%" height="400" style="border:0;border-radius:12px;" loading="lazy"></iframe>

<a :href="withBase('/demos/leetcode/leetcode-0672-interactive.html#mask')">单独打开此交互演示</a>

### 完整 C++17 代码

```cpp
#include <algorithm>
#include <set>
#include <string>
using namespace std;

class Solution {
public:
    int flipLights(int n, int presses) {
        n = min(n, 6);
        set<string> states;

        for (int mask = 0; mask < 16; mask++) {
            int a = (mask >> 3) & 1;
            int b = (mask >> 2) & 1;
            int c = (mask >> 1) & 1;
            int d = mask & 1;
            int cnt = a + b + c + d;

            if (cnt > presses ||
                (presses - cnt) % 2 != 0) {
                continue;
            }

            string s;
            for (int j = 1; j <= n; j++) {
                int state = 1;
                if (a) state ^= 1;
                if (b && j % 2 == 0) state ^= 1;
                if (c && j % 2 == 1) state ^= 1;
                if (d && j % 3 == 1) state ^= 1;
                s += char('0' + state);
            }
            states.insert(s);
        }
        return static_cast<int>(states.size());
    }
};
```

由于枚举次数最多 16，每次最多计算 6 个灯泡，时间复杂度、空间复杂度都是 $O(1)$。

### 逐步模拟完整算法

例如 n=3、presses=2，合法组合包括零个奇数位（按同一开关两次）和全部六个恰好两个奇数位的组合，总共七种；它们产生七个不同状态。

<iframe :src="withBase('/demos/leetcode/leetcode-0672-interactive.html#enumeration')" sandbox="allow-scripts" title="完整算法逐步模拟" width="100%" height="760" style="border:0;border-radius:12px;" loading="lazy"></iframe>

<a :href="withBase('/demos/leetcode/leetcode-0672-interactive.html#enumeration')">单独打开此交互演示</a>

## 8. 解法三：数学分类讨论

| n / presses | 0 | 1 | 2 | ≥3 |
| --- | ---: | ---: | ---: | ---: |
| 1 | 1 | 2 | 2 | 2 |
| 2 | 1 | 3 | 4 | 4 |
| ≥3 | 1 | 4 | 7 | 8 |

不能单凭样例猜测此表，下面给出证明。

### 8.1 为什么 n≥3 时最多 8 种状态？

开关 1 的反转范围等于开关 2 和 3 的反转范围之并（且后二者不相交）。因此，按开关 1 一次与分别按开关 2、3 一次具有相同效果。

令 $u=a\oplus c$，$v=a\oplus b$，$w=d$，则第 j 个灯泡的最终状态可写为：

- j 为奇数：初始 1 异或 u；
- j 为偶数：初始 1 异或 v；
- 若 j 模 3 余 1，再额外异或 w。

特别地，前三只灯泡的状态为：

```text
s1 = 1 ^ u ^ w
s2 = 1 ^ v
s3 = 1 ^ u
```

由前三只灯泡可恢复 u、v、w（u=1^s3，v=1^s2，w=s1^s3），故只要 n≥3，三个独立的奇偶位就唯一决定全部灯泡状态，最多 $2^3=8$ 种。

### 8.2 为什么按压次数为 1、2、≥3 时分别得到 4、7、8？

对于 n≥3，若两组四位组合产生相同灯泡状态，必须具有相同的 u、v、w。这意味着两组要么本身相同，要么正好在 a、b、c 三位上同时取反，d 不变（异或 1110）。

同时取反三个二进制位会改变组合中 1 的个数的奇偶性。故**在固定按压次数允许的同一奇偶性组合中，不同组合一定产生不同状态。**

于是直接统计合法组合：

| presses | 合法 cnt | 组合数 = 状态数（n≥3） |
| --- | --- | ---: |
| 0 | 0 | 1 |
| 1 | 1 | 4 |
| 2 | 0、2 | 1 + 6 = 7 |
| ≥3 且为奇数 | 1、3 | 4 + 4 = 8 |
| ≥4 且为偶数 | 0、2、4 | 1 + 6 + 1 = 8 |

因此 n≥3 时，合法组合数恰好就是最终状态数。n=1 或 n=2 时，由于灯泡数量不足，仍可能出现额外的状态重复。

### 8.3 n=1 或 n=2 的证明

- n=1：只有开、关两种状态。开关 2 不影响该灯泡，因此任意正数次操作都可以通过全部按开关 2 保持打开，或用一次开关 1 和剩余开关 2 使其关闭。
- n=2：一次操作得到 00、01、10 三种状态；恰好两次时，同一个开关按两次得到 11，按 2+3 得 00，按 1+3 得 10，按 1+2 得 01。因此两次时已达到所有四种状态。恰好三次时，可用前两次序列加上一回任意固定开关，其反转是可逆映射，仍能得到四种状态；之后同理。

补充：上面的推导还说明，优化解法中的 `min(n,6)` 可以进一步改为 `min(n,3)`，前三只灯泡已经足够。保留 6 的好处是直接来自周期性，较容易发现和证明。

### 完整 C++17 代码

```cpp
class Solution {
public:
    int flipLights(int n, int presses) {
        if (presses == 0) return 1;
        if (n == 1) return 2;
        if (n == 2) return presses == 1 ? 3 : 4;
        if (presses == 1) return 4;
        if (presses == 2) return 7;
        return 8;
    }
};
```

时间和空间复杂度均为 $O(1)$。不过，对于初学者，比起直接背诵这个结论，更重要的是掌握枚举解法的推导过程。

## 9. 易错点与自测

- 将“恰好按压”误解为“最多按压”，忘记剩余次数必须是偶数。
- 直接数合法组合，不对灯泡状态去重。
- 混淆整数 0/1 和字符 '0'/'1'，应使用 `char('0' + state)`。
- 灯泡编号从 1 开始，开关 4 的条件是 `j % 3 == 1`。
- 需要处理 presses=0。
- 四层固定长度为 2 的循环是常数次数，并非 $O(n^4)$。

| n | presses | 正确答案 |
| ---: | ---: | ---: |
| 1 | 0 | 1 |
| 1 | 1000 | 2 |
| 2 | 1 | 3 |
| 2 | 2 | 4 |
| 3 | 1 | 4 |
| 3 | 2 | 7 |
| 3 | 3 | 8 |
| 1000 | 0 | 1 |
| 1000 | 1000 | 8 |

## 10. 解法对比与知识总结

| 解法 | 时间复杂度 | 辅助空间复杂度 |
| --- | --- | --- |
| DFS 暴力（逐次操作） | $O(n4^p)$ | $O(p+n)$（原地反转回溯、只保存常数种不同状态） |
| 四层循环枚举 + set | $O(n)$ | $O(n)$ |
| 二进制枚举 + 周期优化 | $O(1)$ | $O(1)$ |
| 数学分类讨论 | $O(1)$ | $O(1)$ |

本题的通用解题路径：

1. 先找出重复操作是否能够抵消。
2. 判断操作顺序是否影响结果。
3. 用奇偶位或其他有限状态压缩大量操作。
4. 保留原题的限制条件（本题为恰好按压次数）。
5. 枚举等效组合，利用集合去重。
6. 若存在周期性或等效关系，再进一步缩小问题规模。

练习建议：先独立实现四层循环的解法，再尝试将其改成 mask 枚举，最后脱离答案证明数学分类结论。

<!-- 博客部署说明：
演示文件位于 docs/public/demos/leetcode/，链接通过 withBase 适配网站部署路径。
同一个 HTML 通过 #switches、#parity、#period、#mask、#enumeration 显示不同的独立交互模块。
直接打开 HTML（不带 hash）可以查看全部模块。
需要 Markdown 渲染器允许原始 HTML 及 iframe；若不允许，使用博客框架的 iframe 组件或直接链接 HTML。
-->
