declare module "virtual:team" {
  const data: {
    demo: boolean;
    people: import("./model").Person[];
    meetings: import("./model").Meeting[];
  };
  export default data;
}
