describe("handlers/antiCrash.js", () => {
  let originalListeners;

  beforeEach(() => {
    originalListeners = {};
    ["unhandledRejection", "uncaughtException", "uncaughtExceptionMonitor", "multipleResolves"].forEach((evt) => {
      originalListeners[evt] = process.listeners(evt);
      process.removeAllListeners(evt);
    });
  });

  afterEach(() => {
    ["unhandledRejection", "uncaughtException", "uncaughtExceptionMonitor", "multipleResolves"].forEach((evt) => {
      process.removeAllListeners(evt);
      originalListeners[evt].forEach((fn) => process.on(evt, fn));
    });
  });

  it("should register unhandledRejection listener", () => {
    const client = {};
    const antiCrash = require("../../handlers/antiCrash");
    antiCrash(client);

    const listeners = process.listeners("unhandledRejection");
    expect(listeners.length).toBeGreaterThan(0);
  });

  it("should register uncaughtException listener", () => {
    const client = {};
    require("../../handlers/antiCrash")(client);

    const listeners = process.listeners("uncaughtException");
    expect(listeners.length).toBeGreaterThan(0);
  });

  it("should register uncaughtExceptionMonitor listener", () => {
    const client = {};
    require("../../handlers/antiCrash")(client);

    const listeners = process.listeners("uncaughtExceptionMonitor");
    expect(listeners.length).toBeGreaterThan(0);
  });

  it("should register multipleResolves listener", () => {
    const client = {};
    require("../../handlers/antiCrash")(client);

    const listeners = process.listeners("multipleResolves");
    expect(listeners.length).toBeGreaterThan(0);
  });

  it("should log unhandledRejection without crashing", () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    const client = {};
    require("../../handlers/antiCrash")(client);

    const handler = process.listeners("unhandledRejection").pop();
    expect(() => handler("test reason", Promise.resolve())).not.toThrow();
    consoleSpy.mockRestore();
  });

  it("should log uncaughtException without crashing", () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    const client = {};
    require("../../handlers/antiCrash")(client);

    const handler = process.listeners("uncaughtException").pop();
    expect(() => handler(new Error("test"), "origin")).not.toThrow();
    consoleSpy.mockRestore();
  });

  it("should log multipleResolves without crashing", () => {
    const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    const client = {};
    require("../../handlers/antiCrash")(client);

    const handler = process.listeners("multipleResolves").pop();
    expect(() => handler("resolve", Promise.resolve(), "reason")).not.toThrow();
    consoleSpy.mockRestore();
  });
});
