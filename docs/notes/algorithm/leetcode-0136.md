---
title: "LeetCode 136 · 只出现一次的数字：异或与成对抵消"
description: "从 O(n) 时间与 O(1) 额外空间的限制出发，理解异或的数学性质、累积状态与成对抵消技巧。"
tags:
  - 算法题解
  - 位运算
  - 异或
  - C++
---

<script setup>
import { withBase } from 'vitepress'
</script>

# LeetCode 136. 只出现一次的数字

- 难度：简单
- 语言：C++17
- 题目：[只出现一次的数字](https://leetcode.cn/problems/single-number/)
- 核心思想：异或（XOR）、成对抵消、累积状态

## 1. 题目描述

给定一个非空整数数组 nums，只有一个元素出现一次，其余每个元素恰好出现两次。找出只出现一次的元素。

题目要求同时满足：

- 时间复杂度 $O(n)$；
- 额外空间复杂度 $O(1)$。

| 输入 | 输出 |
| --- | ---: |
| [2,2,1] | 1 |
| [4,1,2,1,2] | 4 |
| [1] | 1 |

真正的难点不在于找到只出现一次的元素，而在于不能依赖与输入规模成正比的额外容器，也不能使用超线性的时间算法。

## 2. 从常规思路出发

### 2.1 双层循环

对每个元素，扫描整个数组统计其出现次数。若某个元素仅出现一次，即返回它。

```cpp
int singleNumber(vector<int>& nums) {
    for (int i = 0; i < nums.size(); i++) {
        int cnt = 0;
        for (int j = 0; j < nums.size(); j++) {
            if (nums[i] == nums[j]) cnt++;
        }
        if (cnt == 1) return nums[i];
    }
    return 0; // 题目保证存在答案
}
```

时间复杂度 $O(n^2)$，额外空间 $O(1)$。空间满足要求，时间不满足。

### 2.2 排序

如果数组已排序，相同元素就会相邻。可以先排序，再每次跳过一对相等元素。

```cpp
int singleNumber(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    int n = nums.size();
    for (int i = 0; i + 1 < n; i += 2) {
        if (nums[i] != nums[i + 1]) return nums[i];
    }
    return nums[n - 1];
}
```

时间复杂度为 $O(n\log n)$，不满足要求。排序也会改变原数组；常见 std::sort 实现还会使用对数级调用栈。

### 2.3 哈希表

```cpp
int singleNumber(vector<int>& nums) {
    unordered_map<int, int> cnt;
    for (int x : nums) cnt[x]++;
    for (const auto& p : cnt) {
        if (p.second == 1) return p.first;
    }
    return 0; // 题目保证存在答案
}
```

平均时间复杂度 $O(n)$，但需要 $O(n)$ 额外空间，且哈希表的最坏时间复杂度可能退化。

也可以使用 unordered_set：首次遇到元素就插入，第二次遇到就删除。这样的成对抵消思路已经非常接近正确答案，但集合最坏仍要保存线性数量的元素。

| 解法 | 时间复杂度 | 额外空间 | 满足要求？ |
| --- | --- | --- | --- |
| 双层循环 | $O(n^2)$ | $O(1)$ | 否 |
| 排序 + 扫描 | $O(n\log n)$ | 取决于排序实现 | 否 |
| 哈希表计数 | 平均 $O(n)$ | $O(n)$ | 否 |
| 哈希集合插入/删除 | 平均 $O(n)$ | $O(n)$ | 否 |
| 异或 | $O(n)$ | $O(1)$ | 是 |

## 3. 如何从限制条件联想到异或？

题目中最重要的一句话是“其余每个元素均出现两次”。

能不能不保存每个数字的出现次数，而是设计一种运算，让相同的两个数字自动抵消？

我们希望存在一种运算，满足：

- 相同元素合起来变成 0；
- 任何元素与 0 运算后保持不变；
- 运算顺序可以交换。

异或恰好满足这些要求。

## 4. 异或运算 XOR

C++ 中异或运算符为 `^`，不是数学中的乘方。它对两个整数的每个二进制位分别运算，相同为 0，不同为 1。

| A | B | A ^ B |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

例如：

```text
5 = 0101
3 = 0011
    ---- XOR
6 = 0110
```

```cpp
cout << (5 ^ 3);  // 6
```

### 交互实验：逐位计算异或

<iframe :src="withBase('/demos/leetcode/leetcode-0136-interactive.html#xor')" sandbox="allow-scripts" title="异或位运算演示" width="100%" height="500" style="border:0;border-radius:12px;" loading="lazy"></iframe>

<a :href="withBase('/demos/leetcode/leetcode-0136-interactive.html#xor')">?????????</a>

### 4.1 四条核心性质

| 性质 | 公式 | 示例 |
| --- | --- | --- |
| 自身抵消 | $a\oplus a=0$ | 5 ^ 5 = 0 |
| 恒等性 | $a\oplus0=a$ | 5 ^ 0 = 5 |
| 交换律 | $a\oplus b=b\oplus a$ | 5 ^ 3 = 3 ^ 5 |
| 结合律 | $(a\oplus b)\oplus c=a\oplus(b\oplus c)$ | 可以改变运算分组 |

异或的另一个重要结论：

$$
a\oplus b\oplus b=a
$$

也就是说，同一个数异或两次，就恢复原状态。

从每个二进制位的角度看，若该位出现偶数个 1，异或结果为 0；若出现奇数个 1，结果为 1。这就是“奇偶性”的本质。

## 5. 为什么异或可以解决本题？

以 nums=[4,1,2,1,2] 为例。

将所有元素依次异或：

$$
4\oplus1\oplus2\oplus1\oplus2
$$

利用交换律、结合律，将相同元素在数学上重新分组：

$$
=4\oplus(1\oplus1)\oplus(2\oplus2)
$$

相同元素抵消：

$$
=4\oplus0\oplus0=4
$$

注意：这里只是为了证明正确性而重新分组，程序不需要实际排序，也不需要查找每个数字对应的另一个数字。

### 交互实验：成对抵消

<iframe :src="withBase('/demos/leetcode/leetcode-0136-interactive.html#cancel')" sandbox="allow-scripts" title="成对抵消与交换律演示" width="100%" height="490" style="border:0;border-radius:12px;" loading="lazy"></iframe>

<a :href="withBase('/demos/leetcode/leetcode-0136-interactive.html#cancel')">?????????</a>

## 6. 最终算法与 C++17 实现

初始化一个变量 res=0，遍历数组并把所有元素异或到 res 中。

```cpp
class Solution {
public:
    int singleNumber(vector<int>& nums) {
        int res = 0;

        for (int x : nums) {
            res ^= x;
        }

        return res;
    }
};
```

也可以采用普通下标循环：

```cpp
int res = 0;
for (size_t i = 0; i < nums.size(); ++i) {
    res ^= nums[i];
}
return res;
```

其中 `res ^= x` 等价于 `res = res ^ x`。范围 for 循环中的 x 依次取数组中的每个元素。

为什么 res 初始化为 0？因为 0 是异或运算的单位元（恒等元素），不会改变异或结果。若初始化为其他数，最终得到的将是该初始值再异或真正的答案。

### 6.1 逐步模拟

| 阶段 | 当前元素 | 运算 | res |
| --- | ---: | --- | ---: |
| 初始化 | — | — | 0 |
| i=0 | 4 | 0 ^ 4 | 4 |
| i=1 | 1 | 4 ^ 1 | 5 |
| i=2 | 2 | 5 ^ 2 | 7 |
| i=3 | 1 | 7 ^ 1 | 6 |
| i=4 | 2 | 6 ^ 2 | 4 |

中间 res 可能不是原数组中的任何一个元素，这并不意味着算法错误。它记录的是当前已经处理的所有元素的累积异或结果，而不是“当前找到的唯一元素”。

<iframe :src="withBase('/demos/leetcode/leetcode-0136-interactive.html#scan')" sandbox="allow-scripts" title="Single Number 异或算法逐步模拟" width="100%" height="780" style="border:0;border-radius:12px;" loading="lazy"></iframe>

<a :href="withBase('/demos/leetcode/leetcode-0136-interactive.html#scan')">?????????</a>

### 6.2 正确性证明：循环不变量

设处理了数组的前 k 个元素。循环不变量为：

$$
res=\bigoplus_{i=0}^{k-1}nums[i]
$$

- **初始化：** k=0 时，空异或的值定义为 0，res=0，不变量成立。
- **保持：** 每处理一个新元素 nums[k]，执行 res ^= nums[k]，因此 res 等于前 k+1 个元素的异或结果。
- **终止：** k=n 时，res 是全部元素的异或。由交换律、结合律可将每个重复元素配对；每对抵消为 0，唯一出现一次的元素保留下来。

所以返回值必然是题目要求的元素。

## 7. 复杂度分析

### 时间复杂度

每个元素恰好访问一次。对于固定字长的 int，异或运算的时间复杂度为 $O(1)$。

$$
T(n)=n\cdot O(1)=O(n)
$$

### 空间复杂度

只使用累积变量 res 和循环所需的常数个变量，不创建新数组、哈希表或集合。

因此：

$$
S(n)=O(1)
$$

题目已经提供的输入数组不计入额外空间复杂度；本算法也不会修改输入数组。

这体现了重要的算法优化思想：某些问题不必保存所有历史信息，只需要维护一个足以恢复最终答案的累积状态。

## 8. 负数、零与边界条件

异或同样适用于负数。现代常见的 C++ 运行环境使用补码表示有符号整数，对相同负数进行按位异或仍然得到 0。

| 测试输入 | 预期输出 | 说明 |
| --- | ---: | --- |
| [1] | 1 | 单元素 |
| [0] | 0 | 唯一元素为 0 |
| [2,2,0] | 0 | 成对元素抵消 |
| [-3,5,5,2,2] | -3 | 唯一元素为负数 |
| [-5,2,-5] | 2 | 重复负数抵消 |
| [2,1,2,3,3] | 1 | 重复元素不相邻 |

交互页面以 32 位补码模拟有符号整数；为方便查看，小的非负数有时只展示低 8 位，其余高位均为 0。

## 9. 易错点与适用范围

- `^` 是按位异或，不是乘方，也不同于按位或。
- res 必须初始化为 0。
- 不需要对数组排序。
- 不能把中间 res 当作已经找到的最终答案。
- 若题目不保证其它元素都是成对出现，则不能直接使用本算法来求唯一元素。例如 [2,2,2,5] 的异或结果是 7，而不是 5。
- 如果其余元素出现任意偶数次，本方法仍然适用；更一般地，全数组异或得到所有出现奇数次元素的异或值。

| 题目特征 | 对应思路 |
| --- | --- |
| 唯一一个数出现奇数次，其余出现偶数次 | 全部元素异或 |
| 唯一一个数出现一次，其余出现三次 | 按位统计模 3 等方法 |
| 两个数出现一次，其余出现两次 | 先异或，利用不同二进制位分组，再分别异或 |
| 普通频次统计 | map 或 unordered_map |

## 10. 与 LeetCode 672 的联系

之前的灯泡开关 Ⅱ 中，两个相同的反转操作能够抵消；本题中，两个相同的整数能够抵消。两者共同利用的是：

$$
a\oplus b\oplus b=a
$$

当遇到「成对出现」「奇偶次数」「反转两次恢复」「操作抵消」等特征时，可以主动检查异或是否能够将题目要求压缩成一个常量大小的累积状态。

推荐后续练习：

- [LeetCode 137. 只出现一次的数字 II](https://leetcode.cn/problems/single-number-ii/)：出现三次时如何消除？
- [LeetCode 260. 只出现一次的数字 III](https://leetcode.cn/problems/single-number-iii/)：有两个唯一元素时如何恢复它们？

<!-- 部署：把 leetcode-0136-interactive.html 放在本文可访问的静态资源路径，按实际博客路径修改 iframe src。#xor、#cancel、#scan 分别显示单独模块；不带 hash 时显示全部。Markdown 渲染器需要支持 iframe。 -->
