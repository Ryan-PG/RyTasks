declare module "virtual:team" {
  const data: {
    demo: boolean;
    notes: Record<string, string>;
    people: import("./model").Person[];
    meetings: import("./model").Meeting[];
  };
  export default data;
}
