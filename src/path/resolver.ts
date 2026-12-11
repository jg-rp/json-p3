import { deepEquals } from "../deep_equals.js";
import { isNumber, isString } from "../types.js";
import { BasicNodeList, NodeList } from "./nodes.js";
import { Nothing } from "./nothing.js";

export abstract class Resolver {
  isTruthy(value: unknown): boolean {
    if (value instanceof NodeList || value instanceof BasicNodeList) {
      return value.length > 0;
    }

    if (value === Nothing) {
      return false;
    }

    return !(typeof value === "boolean" && !value);
  }

  eq(left: unknown, right: unknown): boolean {
    if (left instanceof NodeList) {
      switch (left.length) {
        case 0:
          left = Nothing;
          break;
        case 1:
          left = left.nodes[0]!.value;
          break;
        default:
          return false;
      }
    } else if (left instanceof BasicNodeList) {
      switch (left.length) {
        case 0:
          left = Nothing;
          break;
        case 1:
          left = left.nodes[0];
          break;
        default:
          return false;
      }
    }

    if (right instanceof NodeList) {
      switch (right.length) {
        case 0:
          right = Nothing;
          break;
        case 1:
          right = right.nodes[0]!.value;
          break;
        default:
          return false;
      }
    } else if (right instanceof BasicNodeList) {
      switch (right.length) {
        case 0:
          right = Nothing;
          break;
        case 1:
          right = right.nodes[0];
          break;
        default:
          return false;
      }
    }

    if (left === Nothing && right === Nothing) {
      return true;
    }

    return deepEquals(left, right);
  }

  lt(left: unknown, right: unknown): boolean {
    if (left instanceof NodeList) {
      switch (left.length) {
        case 1:
          left = left.nodes[0]!.value;
          break;
        default:
          return false;
      }
    } else if (left instanceof BasicNodeList) {
      switch (left.length) {
        case 1:
          left = left.nodes[0];
          break;
        default:
          return false;
      }
    }

    if (right instanceof NodeList) {
      switch (right.length) {
        case 1:
          right = right.nodes[0]!.value;
          break;
        default:
          return false;
      }
    } else if (right instanceof BasicNodeList) {
      switch (right.length) {
        case 1:
          right = right.nodes[0];
          break;
        default:
          return false;
      }
    }

    if (isString(left) && isString(right)) {
      return this.compareByCodePoint(left, right) < 0;
    }

    if (isNumber(left) && isNumber(right)) {
      return left < right;
    }

    return false;
  }

  // See https://github.com/tc39/proposal-compare-strings-by-codepoint
  compareByCodePoint(left: string, right: string): number {
    const itLeft = left[Symbol.iterator]();
    const itRight = right[Symbol.iterator]();

    while (true) {
      const a = itLeft.next();
      const b = itRight.next();

      if (a.done && b.done) return 0;
      if (a.done) return -1;
      if (b.done) return 1;

      const codePointA = a.value.codePointAt(0);
      const codePointB = b.value.codePointAt(0);

      if (codePointA !== undefined && codePointB !== undefined && codePointA !== codePointB) {
        return codePointA - codePointB;
      }
    }
  }
}
