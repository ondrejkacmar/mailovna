// When each step of a tile's drawing comes, in ms from its start (TilePlay). Here and not in the drawings, which are
// client components: the grid that hands them out renders on the server.
export const STEPS = {
	editor: [300, 1700, 2300, 2900, 4000, 4500, 5000, 5600],
	schedule: [250, 370, 490, 610, 1000, 1500, 1750],
	phone: [700, 2400],
	themes: [],
	website: [1100],
	signup: [200, 1200, 1500, 2100, 2500],
	stats: [100, 1200],
	import: [200, 1500, 1700, 1900],
	delivery: [300, 1000, 1500],
	domain: [600, 1100, 1300, 1500, 1900],
	automation: [200, 600, 1000, 1400, 1800, 2200],
	contact: [200, 700, 1000, 1300],
};
