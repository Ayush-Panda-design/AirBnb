import { useState } from "react"
import { motion } from "framer-motion"
import {
  Building2,
  Castle,
  Mountain,
  Palmtree,
  TentTree,
  Trees,
  Waves,
  Gem,
  Eye,
  Home,
  Filter,
  LayoutGrid,
  Map,
} from "lucide-react"
import FilterPanel from "./FilterPanel"
import { CategoriesSkeleton } from "./states/Skeletons"
import { Button } from "./ui/button"
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs"
import { useSearch } from "../context/SearchContext"

// The names that the backend uses
const categoryIcons = {
  Apartment: Building2,
  Beach: Waves,
  Cabin: Home,
  City: Building2,
  Countryside: Trees,
  Historic: Castle,
  Island: Palmtree,
  Lake: Waves,
  Luxury: Gem,
  Mountain: Mountain,
  Nature: TentTree,
  View: Eye,
  Villa: Home,
}

export default function Categories({ categories, isLoading, prices }) {
  const { filters, updateFilter } = useSearch()
  const [filterOpen, setFilterOpen] = useState(false)

  return (
    <>
      <div className="sticky top-[73px] z-40 border-b border-gray-100 bg-white/90 backdrop-blur-xl md:top-[81px]">
        <div className="mx-auto flex max-w-[1760px] items-center gap-4 px-6 py-3 lg:px-10">
          <div className="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto">
            <CategoryButton
              active={filters.category === "All"}
              onClick={() => updateFilter("category", "All")}
              icon={Filter}
              label="All"
            />

            {isLoading && <CategoriesSkeleton />}
            {categories.map(({ value: category, label }) => {
              const Icon = categoryIcons[category] || Home
              return (
                <CategoryButton
                  key={category}
                  active={filters.category === category}
                  onClick={() => updateFilter("category", category)}
                  icon={Icon}
                  label={label}
                />
              )
            })}
          </div>

          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <Tabs
              value={filters.viewMode}
              onValueChange={(value) => updateFilter("viewMode", value)}
            >
              <TabsList>
                <TabsTrigger value="grid" className="gap-1.5">
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Grid
                </TabsTrigger>
                <TabsTrigger value="map" className="gap-1.5">
                  <Map className="h-3.5 w-3.5" />
                  Map
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <Button variant="outline" onClick={() => setFilterOpen(true)}>
              <Filter className="h-4 w-4" />
              Filters
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-gray-100 px-6 py-2 md:hidden">
          <Tabs
            value={filters.viewMode}
            onValueChange={(value) => updateFilter("viewMode", value)}
          >
            <TabsList>
              <TabsTrigger value="grid">Grid</TabsTrigger>
              <TabsTrigger value="map">Map</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="outline" size="sm" onClick={() => setFilterOpen(true)}>
            <Filter className="h-4 w-4" />
            Filters
          </Button>
        </div>
      </div>

      <FilterPanel open={filterOpen} onOpenChange={setFilterOpen} prices={prices} />
    </>
  )
}

function CategoryButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`relative flex min-w-[72px] shrink-0 flex-col items-center gap-1.5 px-3 pb-2 pt-1 text-xs font-semibold whitespace-nowrap transition ${
        active ? "text-gray-800" : "text-gray-500 hover:text-gray-800"
      }`}
    >
      <Icon className="h-6 w-6" strokeWidth={1.5} />
      {label}
      {active && (
        <motion.span
          layoutId="category-underline"
          className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-gray-900"
        />
      )}
    </button>
  )
}
