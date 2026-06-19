jest.mock("discord.js", () => {
  class MockCollection extends Map {
    constructor() {
      super();
    }
  }
  class MockMessageEmbed {
    constructor() {
      this.data = {};
    }
    setTitle(t) { this.data.title = t; return this; }
    setColor(c) { this.data.color = c; return this; }
    setDescription(d) { this.data.description = d; return this; }
    setURL(u) { this.data.url = u; return this; }
    setThumbnail(t) { this.data.thumbnail = t; return this; }
    setFooter(t, i) { this.data.footer = { text: t, icon: i }; return this; }
  }
  return {
    MessageEmbed: MockMessageEmbed,
    Collection: MockCollection,
    MessageButton: class { setStyle() { return this; } setCustomId() { return this; } setEmoji() { return this; } setLabel() { return this; } },
    MessageActionRow: class { addComponents() { return this; } },
  };
});

const {
  nFormatter,
  shuffle,
  formatDate,
  delay,
  getRandomInt,
  duration,
  getRandomNum,
  createBar,
  format,
  escapeRegex,
  arrayMove,
  isValidURL,
  parseMilliseconds,
  onCoolDown,
  replacemsg,
  check_if_dj,
} = require("../../handlers/functions");

describe("handlers/functions.js", () => {

  // --- nFormatter ---
  describe("nFormatter", () => {
    it("should format small numbers without suffix", () => {
      expect(nFormatter(999)).toBe("999");
    });

    it("should format thousands with k suffix", () => {
      expect(nFormatter(1000)).toBe("1k");
      expect(nFormatter(1500)).toBe("1.5k");
    });

    it("should format millions with M suffix", () => {
      expect(nFormatter(1000000)).toBe("1M");
      expect(nFormatter(2500000)).toBe("2.5M");
    });

    it("should format billions with G suffix", () => {
      expect(nFormatter(1000000000)).toBe("1G");
    });

    it("should return '0' for 0", () => {
      expect(nFormatter(0)).toBe("0");
    });

    it("should respect custom digits parameter", () => {
      expect(nFormatter(1234, 1)).toBe("1.2k");
      expect(nFormatter(1234, 0)).toBe("1k");
    });

    it("should handle negative-ish edge cases", () => {
      expect(nFormatter(-1)).toBe("0");
    });
  });

  // --- shuffle ---
  describe("shuffle", () => {
    it("should return an array of the same length", () => {
      const arr = [1, 2, 3, 4, 5];
      const result = shuffle([...arr]);
      expect(result).toHaveLength(arr.length);
    });

    it("should contain the same elements", () => {
      const arr = [1, 2, 3, 4, 5];
      const result = shuffle([...arr]);
      expect(result.sort()).toEqual(arr.sort());
    });

    it("should handle single element array", () => {
      expect(shuffle([1])).toEqual([1]);
    });

    it("should handle empty array", () => {
      expect(shuffle([])).toEqual([]);
    });
  });

  // --- formatDate ---
  describe("formatDate", () => {
    it("should format a Date object to en-US format", () => {
      const date = new Date("2024-01-15T00:00:00Z");
      const result = formatDate(date);
      expect(result).toBe("1/15/2024");
    });

    it("should format a timestamp number", () => {
      const ts = new Date("2024-06-01T00:00:00Z").getTime();
      const result = formatDate(ts);
      expect(result).toBe("6/1/2024");
    });
  });

  // --- delay ---
  describe("delay", () => {
    it("should resolve after the given milliseconds", async () => {
      const start = Date.now();
      await delay(50);
      const elapsed = Date.now() - start;
      expect(elapsed).toBeGreaterThanOrEqual(40);
    });

    it("should resolve with value 2", async () => {
      const result = await delay(10);
      expect(result).toBe(2);
    });
  });

  // --- getRandomInt ---
  describe("getRandomInt", () => {
    it("should return a number between 0 and max (exclusive)", () => {
      for (let i = 0; i < 50; i++) {
        const result = getRandomInt(10);
        expect(result).toBeGreaterThanOrEqual(0);
        expect(result).toBeLessThan(10);
      }
    });

    it("should return 0 when max is 1", () => {
      expect(getRandomInt(1)).toBe(0);
    });
  });

  // --- getRandomNum ---
  describe("getRandomNum", () => {
    it("should return a number", () => {
      const result = getRandomNum(1, 10);
      expect(typeof result).toBe("number");
    });
  });

  // --- duration ---
  describe("duration", () => {
    it("should format milliseconds into human-readable parts", () => {
      const result = duration(90061000);
      expect(result).toContain("1 Day");
      expect(result).toContain("1 Hr");
      expect(result).toContain("1 Min");
      expect(result).toContain("1 Sec");
    });

    it("should return 'instantly' for 0", () => {
      expect(duration(0)).toBe("instantly");
    });

    it("should pluralize correctly", () => {
      const result = duration(7200000); // 2 hours
      expect(result).toContain("2 Hrs");
    });

    it("should include milliseconds when useMilli is true", () => {
      const result = duration(1500, true);
      expect(result).toContain("500 ms");
    });
  });

  // --- parseMilliseconds ---
  describe("parseMilliseconds", () => {
    it("should parse 0 milliseconds", () => {
      const result = parseMilliseconds(0);
      expect(result.days).toBe(0);
      expect(result.hours).toBe(0);
      expect(result.minutes).toBe(0);
      expect(result.seconds).toBe(0);
      expect(result.milliseconds).toBe(0);
    });

    it("should parse a complex duration", () => {
      // 1 day + 2 hours + 3 minutes + 4 seconds + 567 ms
      const ms = 86400000 + 7200000 + 180000 + 4000 + 567;
      const result = parseMilliseconds(ms);
      expect(result.days).toBe(1);
      expect(result.hours).toBe(2);
      expect(result.minutes).toBe(3);
      expect(result.seconds).toBe(4);
      expect(result.milliseconds).toBe(567);
    });

    it("should throw for non-number input", () => {
      expect(() => parseMilliseconds("abc")).toThrow(TypeError);
    });
  });

  // --- isValidURL ---
  describe("isValidURL", () => {
    it("should return true for a valid HTTP URL", () => {
      expect(isValidURL("https://example.com")).toBe(true);
    });

    it("should return true for a valid HTTP URL within text", () => {
      expect(isValidURL("play https://youtube.com/watch?v=abc")).toBe(true);
    });

    it("should return false for non-URL text", () => {
      expect(isValidURL("hello world")).toBe(false);
    });

    it("should return false for an empty string", () => {
      expect(isValidURL("")).toBe(false);
    });

    it("should return true for http protocol", () => {
      expect(isValidURL("http://example.com")).toBe(true);
    });

    it("should return false for ftp protocol", () => {
      expect(isValidURL("ftp://example.com")).toBe(false);
    });
  });

  // --- escapeRegex ---
  describe("escapeRegex", () => {
    it("should escape special regex characters", () => {
      expect(escapeRegex("hello.world")).toBe("hello\\.world");
      expect(escapeRegex("a+b*c?")).toBe("a\\+b\\*c\\?");
      expect(escapeRegex("test$")).toBe("test\\$");
    });

    it("should leave normal strings unchanged", () => {
      expect(escapeRegex("hello")).toBe("hello");
    });

    it("should escape all special chars", () => {
      expect(escapeRegex("[test]")).toBe("\\[test\\]");
      expect(escapeRegex("{test}")).toBe("\\{test\\}");
      expect(escapeRegex("(test)")).toBe("\\(test\\)");
      expect(escapeRegex("a|b")).toBe("a\\|b");
    });
  });

  // --- arrayMove ---
  describe("arrayMove", () => {
    it("should move an element from one position to another", () => {
      const result = arrayMove([1, 2, 3, 4, 5], 0, 2);
      expect(result).toEqual([2, 3, 1, 4, 5]);
    });

    it("should handle moving to the end", () => {
      const result = arrayMove([1, 2, 3], 0, 2);
      expect(result).toEqual([2, 3, 1]);
    });

    it("should handle negative from index", () => {
      const result = arrayMove([1, 2, 3, 4], -1, 0);
      expect(result).toEqual([4, 1, 2, 3]);
    });

    it("should return a new array (not mutate original)", () => {
      const original = [1, 2, 3];
      const result = arrayMove(original, 0, 2);
      expect(result).not.toBe(original);
    });

    it("should not move if from is out of range", () => {
      const result = arrayMove([1, 2, 3], 10, 0);
      expect(result).toEqual([1, 2, 3]);
    });
  });

  // --- format ---
  describe("format", () => {
    it("should format milliseconds into MM:SS for short durations", () => {
      const result = format(65000); // 1 min 5 sec
      expect(result).toMatch(/01:05/);
      expect(result).toContain("65 Seconds");
    });

    it("should format with hours for long durations", () => {
      const result = format(3661000); // 1h 1m 1s
      expect(result).toMatch(/01:61:01/);
    });

    it("should format 0 milliseconds", () => {
      const result = format(0);
      expect(result).toContain("00:00");
    });
  });

  // --- replacemsg ---
  describe("replacemsg", () => {
    it("should replace %{prefix}% with provided prefix", () => {
      const result = replacemsg("Use %{prefix}%help", { prefix: "!" });
      expect(result).toBe("Use !help");
    });

    it("should replace %{commandname}% with command name", () => {
      const result = replacemsg("Command: %{commandname}%", { command: { name: "play" } });
      expect(result).toBe("Command: play");
    });

    it("should replace %{timeleft}% with formatted time", () => {
      const result = replacemsg("Wait %{timeleft}%s", { timeLeft: 3.456 });
      expect(result).toBe("Wait 3.5s");
    });

    it("should replace %{commandaliases}%", () => {
      const result = replacemsg("Aliases: %{commandaliases}%", { command: { aliases: ["p", "pl"] } });
      expect(result).toBe("Aliases: `p`,`pl`");
    });

    it("should replace %{commandmemberpermissions}%", () => {
      const result = replacemsg("Perms: %{commandmemberpermissions}%", { command: { memberpermissions: ["ADMIN"] } });
      expect(result).toBe("Perms: `ADMIN`");
    });

    it("should replace %{errormessage}% from error.message", () => {
      const result = replacemsg("Error: %{errormessage}%", { error: { message: "fail", stack: "stack" } });
      expect(result).toBe("Error: fail");
    });

    it("should replace %{errormessage}% from string error", () => {
      const result = replacemsg("Error: %{errormessage}%", { error: "something broke" });
      expect(result).toBe("Error: something broke");
    });

    it("should replace %{errorstack}%", () => {
      const result = replacemsg("Stack: %{errorstack}%", { error: { message: "fail", stack: "Error at line 1" } });
      expect(result).toBe("Stack: Error at line 1");
    });

    it("should keep placeholder when option not provided", () => {
      const result = replacemsg("Prefix: %{prefix}%", {});
      expect(result).toBe("Prefix: %{prefix}%");
    });

    it("should throw when no text provided", () => {
      expect(() => replacemsg(null)).toThrow();
      expect(() => replacemsg(undefined)).toThrow();
    });

    it("should return text unchanged when no options", () => {
      const result = replacemsg("Hello world");
      expect(result).toBe("Hello world");
    });

    it("should replace %{commandalloweduserids}%", () => {
      const result = replacemsg("Users: %{commandalloweduserids}%", { command: { alloweduserids: ["123", "456"] } });
      expect(result).toBe("Users: <@123>,<@456>");
    });

    it("should replace %{commandrequiredroles}%", () => {
      const result = replacemsg("Roles: %{commandrequiredroles}%", { command: { requiredroles: ["789"] } });
      expect(result).toBe("Roles: <@&789>");
    });
  });

  // --- onCoolDown ---
  describe("onCoolDown", () => {
    let mockClient;
    let mockMessage;
    let mockCommand;

    beforeEach(() => {
      const { Collection } = require("discord.js");
      mockClient = {
        cooldowns: new Collection(),
      };
      mockMessage = {
        client: mockClient,
        member: { id: "user123" },
      };
      mockCommand = {
        name: "testcmd",
        cooldown: 5,
      };
    });

    it("should throw when no message provided", () => {
      expect(() => onCoolDown(null, mockCommand)).toThrow();
    });

    it("should throw when no command provided", () => {
      expect(() => onCoolDown(mockMessage, null)).toThrow();
    });

    it("should return false on first use (not on cooldown)", () => {
      expect(onCoolDown(mockMessage, mockCommand)).toBe(false);
    });

    it("should return time left when on cooldown", () => {
      onCoolDown(mockMessage, mockCommand);
      const result = onCoolDown(mockMessage, mockCommand);
      expect(typeof result).toBe("number");
      expect(result).toBeGreaterThan(0);
      expect(result).toBeLessThanOrEqual(5);
    });

    it("should use default cooldown from settings when not specified on command", () => {
      const cmdNoCooldown = { name: "nocooldown" };
      expect(onCoolDown(mockMessage, cmdNoCooldown)).toBe(false);
    });
  });

  // --- check_if_dj ---
  describe("check_if_dj", () => {
    it("should return false when client is falsy", () => {
      expect(check_if_dj(null, {}, {})).toBe(false);
    });

    it("should return false when no DJ roles configured", () => {
      const client = {
        settings: {
          get: jest.fn().mockReturnValue(""),
        },
      };
      const member = { guild: { id: "guild1" } };
      expect(check_if_dj(client, member, {})).toBe(false);
    });

    it("should return false when member has DJ role", () => {
      const client = {
        settings: {
          get: jest.fn().mockReturnValue(["role1"]),
        },
      };
      const member = {
        guild: {
          id: "guild1",
          roles: { cache: { get: jest.fn().mockReturnValue({ id: "role1" }) } },
        },
        roles: { cache: { has: jest.fn().mockReturnValue(true) } },
        permissions: { has: jest.fn().mockReturnValue(false) },
      };
      const song = { user: { id: "otherUser" } };
      expect(check_if_dj(client, member, song)).toBe(false);
    });

    it("should return false when member is the song requester", () => {
      const client = {
        settings: {
          get: jest.fn().mockReturnValue(["role1"]),
        },
      };
      const member = {
        id: "user1",
        guild: {
          id: "guild1",
          roles: { cache: { get: jest.fn().mockReturnValue({ id: "role1" }) } },
        },
        roles: { cache: { has: jest.fn().mockReturnValue(false) } },
        permissions: { has: jest.fn().mockReturnValue(false) },
      };
      const song = { user: { id: "user1" } };
      expect(check_if_dj(client, member, song)).toBe(false);
    });

    it("should return false when member is ADMINISTRATOR", () => {
      const client = {
        settings: {
          get: jest.fn().mockReturnValue(["role1"]),
        },
      };
      const member = {
        id: "user2",
        guild: {
          id: "guild1",
          roles: { cache: { get: jest.fn().mockReturnValue({ id: "role1" }) } },
        },
        roles: { cache: { has: jest.fn().mockReturnValue(false) } },
        permissions: { has: jest.fn().mockReturnValue(true) },
      };
      const song = { user: { id: "otherUser" } };
      expect(check_if_dj(client, member, song)).toBe(false);
    });

    it("should return DJ role mentions when not a DJ, not admin, not requester", () => {
      const client = {
        settings: {
          get: jest.fn().mockReturnValue(["role1", "role2"]),
        },
      };
      const member = {
        id: "user2",
        guild: {
          id: "guild1",
          roles: { cache: { get: jest.fn().mockReturnValue({ id: "role1" }) } },
        },
        roles: { cache: { has: jest.fn().mockReturnValue(false) } },
        permissions: { has: jest.fn().mockReturnValue(false) },
      };
      const song = { user: { id: "otherUser" } };
      const result = check_if_dj(client, member, song);
      expect(result).toBe("<@&role1>, <@&role2>");
    });
  });
});
