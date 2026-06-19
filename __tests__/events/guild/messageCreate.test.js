jest.mock("discord.js", () => {
  class MockMessageEmbed {
    constructor() { this.data = {}; }
    setTitle(t) { this.data.title = t; return this; }
    setColor(c) { this.data.color = c; return this; }
    setDescription(d) { this.data.description = d; return this; }
    setFooter(t, i) { this.data.footer = { text: t, icon: i }; return this; }
    setTimestamp() { return this; }
  }
  return {
    MessageEmbed: MockMessageEmbed,
    Collection: Map,
  };
});

jest.mock("../../../handlers/functions", () => ({
  onCoolDown: jest.fn().mockReturnValue(false),
  replacemsg: jest.fn((text) => text),
}));

const messageCreate = require("../../../events/guild/messageCreate");
const { onCoolDown, replacemsg } = require("../../../handlers/functions");

describe("events/guild/messageCreate", () => {
  let client;
  let message;

  beforeEach(() => {
    jest.clearAllMocks();
    onCoolDown.mockReturnValue(false);
    replacemsg.mockImplementation((text) => text);

    client = {
      user: { id: "bot123" },
      commands: new Map(),
      aliases: new Map(),
      allEmojis: { x: "X", loading: "L", ping: "P", check_mark: "V" },
      settings: {
        ensure: jest.fn(),
        get: jest.fn((guildId, key) => {
          if (key === "prefix") return "+";
          if (key === "botchannel") return [];
          return undefined;
        }),
      },
    };

    message = {
      guild: { id: "guild1" },
      channel: {
        id: "channel1",
        partial: false,
        fetch: jest.fn().mockResolvedValue(null),
        send: jest.fn().mockResolvedValue({
          delete: jest.fn().mockResolvedValue(null),
        }),
      },
      author: { id: "user1", bot: false },
      member: {
        id: "user1",
        permissions: { has: jest.fn().mockReturnValue(true) },
        roles: { cache: { size: 0, some: jest.fn().mockReturnValue(false) } },
      },
      content: "+ping",
      partial: false,
      fetch: jest.fn().mockResolvedValue(null),
      reply: jest.fn().mockResolvedValue({
        delete: jest.fn().mockResolvedValue(null),
      }),
      client: null,
    };
    message.client = client;
  });

  it("should return early for bot messages", async () => {
    message.author.bot = true;
    await messageCreate(client, message);
    expect(client.settings.ensure).not.toHaveBeenCalled();
  });

  it("should return early when no guild", async () => {
    message.guild = null;
    await messageCreate(client, message);
    expect(client.settings.ensure).not.toHaveBeenCalled();
  });

  it("should return early when no channel", async () => {
    message.channel = null;
    await messageCreate(client, message);
    expect(client.settings.ensure).not.toHaveBeenCalled();
  });

  it("should ensure guild settings on valid message", async () => {
    message.content = "hello";
    await messageCreate(client, message);
    expect(client.settings.ensure).toHaveBeenCalledWith("guild1", expect.objectContaining({
      prefix: "+",
      defaultvolume: 50,
    }));
  });

  it("should return early when message does not start with prefix", async () => {
    message.content = "hello world";
    await messageCreate(client, message);
    expect(client.settings.ensure).toHaveBeenCalled();
  });

  it("should reply with prefix info when bot is mentioned without command", async () => {
    message.content = `<@${client.user.id}>`;
    await messageCreate(client, message);
    expect(message.reply).toHaveBeenCalled();
  });

  it("should execute a found command", async () => {
    const mockRun = jest.fn();
    client.commands.set("ping", {
      name: "ping",
      run: mockRun,
    });
    message.content = "+ping";
    await messageCreate(client, message);
    expect(mockRun).toHaveBeenCalled();
  });

  it("should resolve aliases to commands", async () => {
    const mockRun = jest.fn();
    client.commands.set("ping", {
      name: "ping",
      run: mockRun,
    });
    client.aliases.set("p", "ping");
    message.content = "+p";
    await messageCreate(client, message);
    expect(mockRun).toHaveBeenCalled();
  });

  it("should not execute when command is not found", async () => {
    message.content = "+nonexistent";
    await messageCreate(client, message);
    expect(message.reply).not.toHaveBeenCalled();
  });

  it("should check cooldown and reject if on cooldown", async () => {
    onCoolDown.mockReturnValue(5);
    const mockRun = jest.fn();
    client.commands.set("ping", {
      name: "ping",
      run: mockRun,
    });
    message.content = "+ping";
    await messageCreate(client, message);
    expect(mockRun).not.toHaveBeenCalled();
    expect(message.reply).toHaveBeenCalled();
  });

  it("should reject when user lacks memberpermissions", async () => {
    message.member.permissions.has = jest.fn().mockReturnValue(false);
    const mockRun = jest.fn();
    client.commands.set("admin", {
      name: "admin",
      memberpermissions: ["ADMINISTRATOR"],
      run: mockRun,
    });
    message.content = "+admin";
    await messageCreate(client, message);
    expect(mockRun).not.toHaveBeenCalled();
  });

  it("should reject when user is not in alloweduserids", async () => {
    const mockRun = jest.fn();
    client.commands.set("owneronly", {
      name: "owneronly",
      alloweduserids: ["owner999"],
      run: mockRun,
    });
    message.content = "+owneronly";
    await messageCreate(client, message);
    expect(mockRun).not.toHaveBeenCalled();
  });

  it("should reject when not in botchannel", async () => {
    client.settings.get = jest.fn((guildId, key) => {
      if (key === "prefix") return "+";
      if (key === "botchannel") return ["otherchannel"];
      return undefined;
    });
    message.member.permissions.has = jest.fn().mockReturnValue(false);
    const mockRun = jest.fn();
    client.commands.set("ping", {
      name: "ping",
      run: mockRun,
    });
    message.content = "+ping";
    await messageCreate(client, message);
    expect(mockRun).not.toHaveBeenCalled();
    expect(message.reply).toHaveBeenCalled();
  });

  it("should allow admin in restricted botchannel", async () => {
    client.settings.get = jest.fn((guildId, key) => {
      if (key === "prefix") return "+";
      if (key === "botchannel") return ["otherchannel"];
      return undefined;
    });
    message.member.permissions.has = jest.fn().mockReturnValue(true);
    const mockRun = jest.fn();
    client.commands.set("ping", {
      name: "ping",
      run: mockRun,
    });
    message.content = "+ping";
    await messageCreate(client, message);
    expect(mockRun).toHaveBeenCalled();
  });

  it("should reject when too few args (minargs)", async () => {
    const mockRun = jest.fn();
    client.commands.set("play", {
      name: "play",
      minargs: 1,
      usage: "+play <song>",
      run: mockRun,
    });
    message.content = "+play";
    await messageCreate(client, message);
    expect(mockRun).not.toHaveBeenCalled();
  });

  it("should reject when too many args (maxargs)", async () => {
    const mockRun = jest.fn();
    client.commands.set("vol", {
      name: "vol",
      maxargs: 1,
      usage: "+vol <number>",
      run: mockRun,
    });
    message.content = "+vol 50 extra";
    await messageCreate(client, message);
    expect(mockRun).not.toHaveBeenCalled();
  });

  it("should pass args to command run", async () => {
    const mockRun = jest.fn();
    client.commands.set("play", {
      name: "play",
      run: mockRun,
    });
    message.content = "+play song name here";
    await messageCreate(client, message);
    expect(mockRun).toHaveBeenCalledWith(
      client,
      message,
      ["song", "name", "here"],
      expect.any(Array),
      message.member,
      "song name here",
      "+"
    );
  });

  it("should fetch partial channels and messages", async () => {
    message.channel.partial = true;
    message.partial = true;
    message.content = "hello";
    await messageCreate(client, message);
    expect(message.channel.fetch).toHaveBeenCalled();
    expect(message.fetch).toHaveBeenCalled();
  });

  it("should reject when user lacks requiredroles", async () => {
    message.member.roles.cache.size = 1;
    message.member.roles.cache.some = jest.fn().mockReturnValue(false);
    const mockRun = jest.fn();
    client.commands.set("dj", {
      name: "dj",
      requiredroles: ["djrole123"],
      run: mockRun,
    });
    message.content = "+dj";
    await messageCreate(client, message);
    expect(mockRun).not.toHaveBeenCalled();
  });
});
