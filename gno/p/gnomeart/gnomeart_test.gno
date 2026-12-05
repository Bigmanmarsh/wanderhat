package gnomeart

import (
	"crypto/sha256"
	"strconv"
	"strings"
	"testing"
)

func seedOf(s string) [32]byte { return sha256.Sum256([]byte(s)) }

// seedFor builds a seed whose trait bytes select exactly the given options.
func seedFor(picks [numTraits]int) [32]byte {
	var s [32]byte
	for i := 0; i < numTraits; i++ {
		acc := 0
		for j := 0; j < picks[i]; j++ {
			acc += options[i][j].Weight
		}
		s[2*i] = byte(acc >> 8)
		s[2*i+1] = byte(acc & 0xff)
	}
	return s
}

func TestWeightsSumTo1000(t *testing.T) {
	for i := 0; i < numTraits; i++ {
		sum := 0
		for _, o := range options[i] {
			sum += o.Weight
		}
		if sum != 1000 {
			t.Errorf("trait %s weights sum to %d", traitNames[i], sum)
		}
	}
}

func TestRollDeterministic(t *testing.T) {
	a := Roll(seedOf("g1alice"))
	b := Roll(seedOf("g1alice"))
	if a != b {
		t.Fatal("same seed gave different gnomes")
	}
	if Gnome(a, nil, 0, false) != Gnome(b, nil, 0, false) {
		t.Fatal("same traits drew different SVGs")
	}
}

func TestSeedForSelectsEveryOption(t *testing.T) {
	for i := 0; i < numTraits; i++ {
		for j := range options[i] {
			var p [numTraits]int
			p[i] = j
			got := Roll(seedFor(p))
			if got.Pick[i] != j {
				t.Fatalf("trait %d option %d: rolled %d", i, j, got.Pick[i])
			}
		}
	}
}

func TestTiers(t *testing.T) {
	var common [numTraits]int
	if tr := Roll(seedFor(common)); tr.Tier != TierCommon || tr.Score != 0 {
		t.Fatalf("all-common gnome: tier %d score %d", tr.Tier, tr.Score)
	}
	// Crystal hat (12) alone is Legendary.
	p := common
	p[TraitHat] = 9
	if tr := Roll(seedFor(p)); tr.Tier != TierLegendary {
		t.Fatalf("crystal hat should be Legendary, got %s (%d)", TierName(tr.Tier), tr.Score)
	}
	// Skin never adds rarity.
	for j := range options[TraitSkin] {
		q := common
		q[TraitSkin] = j
		if tr := Roll(seedFor(q)); tr.Score != 0 {
			t.Fatalf("skin option %d added rarity", j)
		}
	}
}

// balanced checks that every opened tag is closed in order.
func balanced(svg string) bool {
	var stack []string
	for i := 0; i < len(svg); i++ {
		if svg[i] != '<' {
			continue
		}
		j := strings.IndexByte(svg[i:], '>')
		if j < 0 {
			return false
		}
		tag := svg[i+1 : i+j]
		i += j
		if strings.HasSuffix(tag, "/") {
			continue
		}
		if strings.HasPrefix(tag, "/") {
			if len(stack) == 0 || stack[len(stack)-1] != tag[1:] {
				return false
			}
			stack = stack[:len(stack)-1]
			continue
		}
		name := tag
		if k := strings.IndexByte(tag, ' '); k >= 0 {
			name = tag[:k]
		}
		stack = append(stack, name)
	}
	return len(stack) == 0
}

func TestEveryOptionDrawsValidSVG(t *testing.T) {
	all := ItemKeys()
	for i := 0; i < numTraits; i++ {
		for j := range options[i] {
			var p [numTraits]int
			p[i] = j
			tr := Roll(seedFor(p))
			for lvl := 0; lvl < 4; lvl++ {
				svg := Gnome(tr, all, lvl, lvl == 3)
				if !balanced(svg) {
					t.Fatalf("unbalanced SVG for trait %d option %d", i, j)
				}
				if len(svg) > 9000 {
					t.Fatalf("SVG too big: %d bytes (trait %d option %d)", len(svg), i, j)
				}
			}
		}
	}
	if !balanced(Mystery()) {
		t.Fatal("mystery SVG unbalanced")
	}
	for _, k := range all {
		if !balanced(ItemIcon(k)) {
			t.Fatalf("item icon %s unbalanced", k)
		}
	}
}

func TestGardenSize(t *testing.T) {
	cells := make([]Cell, 0, 100)
	for i := 0; i < 100; i++ {
		cells = append(cells, Cell{Traits: Roll(seedOf("g" + strconv.Itoa(i))), Hatched: i%7 != 0, Founder: i < 3})
	}
	svg := Garden(cells, 10)
	if !balanced(svg) {
		t.Fatal("garden unbalanced")
	}
	uri := DataURI(svg)
	if len(uri) > 700000 {
		t.Fatalf("garden data URI too big: %d", len(uri))
	}
}

func TestDataURIIsSafe(t *testing.T) {
	uri := DataURI(Gnome(Roll(seedOf("x")), ItemKeys(), 2, true))
	if !strings.HasPrefix(uri, "data:image/svg+xml;utf8,") {
		t.Fatal("bad prefix")
	}
	for _, bad := range []string{"#", " ", "(", ")", "<", ">", "\"", "\n", "[", "]"} {
		if strings.Contains(uri[len("data:image/svg+xml;utf8,"):], bad) {
			t.Fatalf("data URI contains %q", bad)
		}
	}
	img := Image("x [y](z)", "<svg/>")
	if strings.Contains(img[:strings.Index(img, "](")], "(") {
		t.Fatal("alt text not cleaned")
	}
}

func TestLevels(t *testing.T) {
	cases := map[int]int{0: 0, 2: 0, 3: 1, 6: 1, 7: 2, 12: 2, 13: 3, 40: 3}
	for n, want := range cases {
		if got := LevelFor(n); got != want {
			t.Errorf("LevelFor(%d) = %d, want %d", n, got, want)
		}
	}
}

func TestScale(t *testing.T) {
	if s := scale(60); s != "0.5" {
		t.Fatal(s)
	}
	if s := scale(120); s != "1" {
		t.Fatal(s)
	}
}
