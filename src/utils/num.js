export function formatNumber(num) {
    const map = {
        1: "一",
        2: "二",
        3: "三",
        4: "四",
        5: "五",
        6: "六",
        7: "七",
        8: "八",
        9: "九",
        10: "十",
        11: "十一",
        12: "十二",
        13: "十三",
        14: "十四",
        15: "十五",
    };
    /*
  const numStr = num.toString();
  if (numStr.length === 1 || num === 10) {
    return map[num];
  } else {
    return `${map[numStr[0]]}${map[numStr[1]]}`;
  }

   */
    return map[num];
}

export function formatCnNumber(numStr) {
    const map = {
        一: 1,
        二: 2,
        三: 3,
        四: 4,
        五: 5,
        六: 6,
        七: 7,
        八: 8,
        九: 9,
        十: 10,
    };
    if (numStr.length === 1) {
        return map[numStr];
    } else {
        if (numStr[0] === "十") {
            return map[numStr[0]] + map[numStr[1]];
        }
        return map[numStr[0]] * 10 + map[numStr[1]];
    }
}
