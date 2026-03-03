// ─── Parsers ─────────────────────────────────────────────────────────────────

function isYes(text) {
  return /\b(yes|yeah|yep|yup|sure|correct|right|absolutely|definitely|of course|affirmative|indeed|uh.?huh|mm.?hmm|for sure|totally)\b/i.test(text)
}

function isNo(text) {
  return /\b(no|nope|nah|not really|none|never|negative|haven'?t|don'?t|didn'?t|nada|zero|clean)\b/i.test(text)
}

const FILLER = new Set([
  'yes', 'yeah', 'yep', 'no', 'nope', 'my', 'the', 'a', 'an', 'and', 'but', 'or',
  'is', 'are', 'was', 'were', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
  'would', 'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'to', 'of',
  'in', 'on', 'at', 'by', 'for', 'with', 'about', 'from', 'up', 'down', 'out',
  'it', 'its', 'they', 'he', 'she', 'we', 'you', 'i', 'me', 'him', 'her', 'us',
  'them', 'husband', 'wife', 'son', 'daughter', 'father', 'mother', 'brother',
  'sister', 'partner', 'spouse', 'child', 'kid', 'friend', 'name', 'just', 'also',
  'his', 'her', 's', 't', 'also', 'that', 'this', 'then', 'so', 'not', 'too',
  'very', 'here', 'there', 'when', 'how', 'what', 'who', 'old', 'age',
])

function extractAge(text) {
  const match = text.match(/\b(1[6-9]|[2-9]\d|1[01]\d)\b/)
  return match ? parseInt(match[1]) : null
}

function extractName(text, age) {
  let s = text
  s = s.replace(/\b(i'?m|i am|my name is|name'?s|call me|it'?s|this is)\b/gi, ' ')
  if (age != null) {
    s = s.replace(/\b(and|,)?\s*i'?m\s+\d+\b/gi, ' ')
    s = s.replace(/\b(and|,)?\s*\d+\s*(years?\s*old|yrs?\.?\s*old|y\.?o\.?)?\b/g, ' ')
    s = s.replace(new RegExp(`\\b${age}\\b`, 'g'), ' ')
  }
  s = s.replace(/\b(years?\s*old|yrs?\.?\s*old|y\.?o\.?)\b/gi, ' ')
  s = s.replace(/[,\.!;:?]/g, ' ').trim().replace(/\s+/g, ' ')

  const words = s.split(' ').filter(w => w.length > 1 && !FILLER.has(w.toLowerCase()))
  if (words.length === 0) return null
  return words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')
}

function extractGender(text) {
  const t = text.toLowerCase().trim()
  if (/\b(male|man|guy|boy|he\/him|gentleman)\b/.test(t) || /^\s*m\s*$/.test(t)) return 'male'
  if (/\b(female|woman|girl|lady|she\/her)\b/.test(t) || /^\s*f\s*$/.test(t)) return 'female'
  if (/\b(non.?binary|they\/them|genderqueer|prefer not|rather not)\b/.test(t)) return 'non-binary'
  return null
}

function extractMaritalStatus(text) {
  const t = text.toLowerCase()
  if (/\bmarried\b/.test(t)) return 'married'
  if (/\bsingle\b/.test(t)) return 'single'
  if (/\bdivorced\b/.test(t)) return 'divorced'
  if (/\bwidow(ed)?\b/.test(t)) return 'widowed'
  if (/\bseparated\b/.test(t)) return 'separated'
  if (/\b(domestic partner|partnered)\b/.test(t)) return 'domestic partner'
  if (/\b(it'?s complicated|complicated|other)\b/.test(t)) return 'other'
  return null
}

function extractZip(text) {
  const match = text.match(/\b(\d{5})\b/)
  return match ? match[1] : null
}

function extractNumber(text) {
  const t = text.replace(/,/g, '')
  const kMatch = t.match(/(\d+\.?\d*)\s*k\b/i)
  if (kMatch) return Math.round(parseFloat(kMatch[1]) * 1000)
  const thousandMatch = t.match(/(\d+\.?\d*)\s*thousand/i)
  if (thousandMatch) return Math.round(parseFloat(thousandMatch[1]) * 1000)
  const match = t.match(/\b(\d+)\b/)
  return match ? parseInt(match[1]) : null
}

function extractYearsLicensed(text) {
  if (/\b(just got|brand.?new|recent|few months|month|brand new|this year|just passed)\b/i.test(text)) return 0
  return extractNumber(text)
}

function extractMiles(text) {
  const t = text.replace(/,/g, '')
  const kMatch = t.match(/(\d+\.?\d*)\s*k\b/i)
  if (kMatch) return Math.round(parseFloat(kMatch[1]) * 1000)
  const thousandMatch = t.match(/(\d+\.?\d*)\s*thousand/i)
  if (thousandMatch) return Math.round(parseFloat(thousandMatch[1]) * 1000)
  const match = t.match(/\b(\d+)\b/)
  if (match) {
    const n = parseInt(match[1])
    // small number → assume thousands (e.g. "15" → 15,000)
    if (n > 0 && n <= 100) return n * 1000
    return n
  }
  return null
}

const MAKES = {
  'acura': 'Acura', 'alfa romeo': 'Alfa Romeo', 'audi': 'Audi',
  'bmw': 'BMW', 'buick': 'Buick', 'cadillac': 'Cadillac',
  'chevrolet': 'Chevrolet', 'chevy': 'Chevrolet', 'chrysler': 'Chrysler',
  'dodge': 'Dodge', 'fiat': 'FIAT', 'ford': 'Ford',
  'genesis': 'Genesis', 'gmc': 'GMC', 'honda': 'Honda',
  'hyundai': 'Hyundai', 'infiniti': 'INFINITI', 'jaguar': 'Jaguar',
  'jeep': 'Jeep', 'kia': 'Kia', 'land rover': 'Land Rover',
  'lexus': 'Lexus', 'lincoln': 'Lincoln', 'mazda': 'Mazda',
  'mercedes-benz': 'Mercedes-Benz', 'mercedes': 'Mercedes-Benz',
  'mini': 'MINI', 'mitsubishi': 'Mitsubishi', 'nissan': 'Nissan',
  'porsche': 'Porsche', 'ram': 'RAM', 'subaru': 'Subaru',
  'tesla': 'Tesla', 'toyota': 'Toyota', 'volkswagen': 'Volkswagen',
  'vw': 'Volkswagen', 'volvo': 'Volvo',
}

function extractVehicleInfo(text) {
  const yearMatch = text.match(/\b(19[6-9]\d|20[0-2]\d)\b/)
  const year = yearMatch ? parseInt(yearMatch[0]) : null

  const lower = text.toLowerCase()
  let make = null
  let makeKey = null
  // Longest key first so "mercedes-benz" matches before "mercedes"
  for (const key of Object.keys(MAKES).sort((a, b) => b.length - a.length)) {
    if (lower.includes(key)) {
      make = MAKES[key]
      makeKey = key
      break
    }
  }

  let model = text
  if (yearMatch) model = model.replace(yearMatch[0], '')
  if (makeKey) model = model.replace(new RegExp(makeKey, 'gi'), '')
  model = model.replace(/[,\.!;]/g, ' ').trim().replace(/\s+/g, ' ')
  if (model) {
    model = model.split(' ').filter(w => w.length > 0)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
  }

  return { year, make, model: model || null }
}

function extractVehicleUse(text) {
  const t = text.toLowerCase()
  if (/\b(commut|work|job|office|daily driver|back and forth|to and from)\b/.test(t)) return 'commute'
  if (/\b(pleasure|personal|leisure|weekend|recreation|fun|occasional|everyday|errands)\b/.test(t)) return 'pleasure'
  if (/\b(business|commercial|work vehicle|delivery|rideshare|uber|lyft|doordash|instacart)\b/.test(t)) return 'business'
  return null
}

function extractOwnership(text) {
  const t = text.toLowerCase()
  if (/\b(own|owned|paid off|outright|mine|free and clear|no payment|no loan)\b/.test(t)) return 'owned'
  if (/\b(financ|loan|payment|owe|bank|credit union|making payments|still owe|monthly payment)\b/.test(t)) return 'financed'
  if (/\bleas\b/.test(t)) return 'leased'
  return null
}

function extractDeductible(text) {
  const match = text.match(/\$?(\d[\d,]*)\b/)
  if (match) {
    const n = parseInt(match[1].replace(/,/g, ''))
    if (n > 0) {
      if (n <= 375) return 250
      if (n <= 750) return 500
      if (n <= 1250) return 1000
      return n
    }
  }
  if (/\b(low|lowest|minimum|smallest|two fifty|250)\b/i.test(text)) return 250
  if (/\b(middle|mid|moderate|five hundred|500)\b/i.test(text)) return 500
  if (/\b(high|highest|maximum|largest|thousand|1000|1,000)\b/i.test(text)) return 1000
  return null
}

function extractExtras(text) {
  const t = text.toLowerCase()
  if (/\b(neither|none|no|nothing|skip|no thanks)\b/.test(t)) return { roadside: false, rental: false }
  const both = /\b(both|all|everything)\b/.test(t)
  const roadside = both || /\b(roadside|tow|towing|breakdown)\b/.test(t)
  const rental = both || /\b(rental|rent|loaner)\b/.test(t)
  // bare "yes" = both
  if (!both && !roadside && !rental && isYes(text)) return { roadside: true, rental: true }
  return { roadside, rental }
}

// ─── Engine ───────────────────────────────────────────────────────────────────

export function createConversationEngine() {
  const data = {
    primary_driver: {
      name: null, age: null, gender: null, marital_status: null,
      zip_code: null, years_licensed: null, accidents: [], violations: [], dui: false,
    },
    additional_drivers: [],
    vehicles: [],
    current_insurance: {
      currently_insured: null, carrier: null, years_continuous: null, lapse_months: null,
    },
    coverage_preferences: {
      coverage_level: null, deductible: null, roadside_assistance: false, rental_reimbursement: false,
    },
  }

  let step = 'NAME_AGE'
  let pendingVehicle = {}

  function go(message, nextStep) {
    step = nextStep
    return { message, isComplete: false, quoteData: null }
  }

  function retry(hint) {
    // step unchanged
    return { message: hint, isComplete: false, quoteData: null }
  }

  function finish() {
    step = 'DONE'
    const first = data.primary_driver.name ? `, ${data.primary_driver.name.split(' ')[0]}` : ''
    return {
      message: `That's everything I need${first}! I've put together a summary of your information on the right. An agent will reach out shortly with your personalized quote. Thanks for taking the time!`,
      isComplete: true,
      quoteData: data,
    }
  }

  const handlers = {

    NAME_AGE(text) {
      const age = extractAge(text)
      const name = extractName(text, age)
      if (age && name) {
        data.primary_driver.age = age
        data.primary_driver.name = name
        return go(`Nice to meet you, ${name}! Do you identify as male, female, or something else?`, 'GENDER')
      }
      if (age) {
        data.primary_driver.age = age
        return go(`Got it — ${age} years old. And what's your name?`, 'NAME_ONLY')
      }
      if (name) {
        data.primary_driver.name = name
        return go(`Nice to meet you, ${name}! How old are you?`, 'AGE_ONLY')
      }
      return retry("Happy to help! Could you share your name and age to get us started?")
    },

    NAME_ONLY(text) {
      const name = extractName(text, null)
      if (name) {
        data.primary_driver.name = name
        return go(`Nice to meet you, ${name}! Do you identify as male, female, or something else?`, 'GENDER')
      }
      return retry("What's your name?")
    },

    AGE_ONLY(text) {
      const age = extractAge(text)
      if (age) {
        data.primary_driver.age = age
        return go("Do you identify as male, female, or something else?", 'GENDER')
      }
      return retry("How old are you?")
    },

    GENDER(text) {
      const gender = extractGender(text)
      if (gender) {
        data.primary_driver.gender = gender
        return go("Got it! And are you currently single, married, divorced, or something else?", 'MARITAL_STATUS')
      }
      return retry("Could you share your gender? Male, female, or something else works.")
    },

    MARITAL_STATUS(text) {
      const status = extractMaritalStatus(text)
      if (status) {
        data.primary_driver.marital_status = status
        return go("What's your ZIP code?", 'ZIP')
      }
      return retry("Are you single, married, divorced, or something else?")
    },

    ZIP(text) {
      const zip = extractZip(text)
      if (zip) {
        data.primary_driver.zip_code = zip
        return go("How many years have you had your driver's license?", 'YEARS_LICENSED')
      }
      return retry("Could you share your 5-digit ZIP code?")
    },

    YEARS_LICENSED(text) {
      const years = extractYearsLicensed(text)
      if (years !== null) {
        data.primary_driver.years_licensed = years
        return go("Have you had any at-fault accidents in the past 5 years?", 'ACCIDENTS')
      }
      return retry("How many years have you been licensed to drive?")
    },

    ACCIDENTS(text) {
      if (isNo(text)) {
        return go("Good to know! Any traffic violations in the past 5 years — speeding tickets, red lights, that sort of thing?", 'VIOLATIONS')
      }
      if (isYes(text)) {
        return go("Sorry to hear that. Roughly how many, and when was the most recent one?", 'ACCIDENT_DETAILS')
      }
      return retry("Have you had any at-fault accidents in the past 5 years? A simple yes or no works.")
    },

    ACCIDENT_DETAILS(text) {
      const count = extractNumber(text) || 1
      data.primary_driver.accidents.push({ details: text, count })
      return go("Got it, thanks for sharing. Any traffic violations in the past 5 years?", 'VIOLATIONS')
    },

    VIOLATIONS(text) {
      if (isNo(text)) {
        return go("Any DUI or DWI in the past 10 years?", 'DUI')
      }
      const hasKeyword = /\b(ticket|violation|speeding|ran|rolling|stop sign|reckless|citation|moving)\b/i.test(text)
      if (hasKeyword) {
        data.primary_driver.violations.push({ details: text })
        return go("Got that noted. Any DUI or DWI in the past 10 years?", 'DUI')
      }
      if (isYes(text)) {
        return go("What kind of violation was it, and roughly when?", 'VIOLATION_DETAILS')
      }
      // Assume they described it
      data.primary_driver.violations.push({ details: text })
      return go("Got it. Any DUI or DWI in the past 10 years?", 'DUI')
    },

    VIOLATION_DETAILS(text) {
      data.primary_driver.violations.push({ details: text })
      return go("Any DUI or DWI in the past 10 years?", 'DUI')
    },

    DUI(text) {
      data.primary_driver.dui = isYes(text)
      return go("Are there any other drivers in your household who will use this vehicle?", 'OTHER_DRIVERS')
    },

    OTHER_DRIVERS(text) {
      if (isNo(text)) {
        return go("Now let's talk about the vehicle. What year, make, and model is it?", 'VEHICLE_YEAR')
      }
      return go("Sure! What's their name and age?", 'OTHER_DRIVER_INFO')
    },

    OTHER_DRIVER_INFO(text) {
      const age = extractAge(text)
      const name = extractName(text, age)
      data.additional_drivers.push({ name: name || 'Unknown', age: age || null, license_status: 'valid' })
      const display = name || 'them'
      return go(`Got it — ${display}. Anyone else in the household?`, 'MORE_DRIVERS')
    },

    MORE_DRIVERS(text) {
      if (isNo(text)) {
        return go("Now let's talk about the vehicle. What year, make, and model is it?", 'VEHICLE_YEAR')
      }
      // Check for inline info ("my wife Lisa, 40")
      const age = extractAge(text)
      const name = extractName(text, age)
      if (name || age) {
        data.additional_drivers.push({ name: name || 'Unknown', age: age || null, license_status: 'valid' })
        const display = name || 'them'
        return go(`Got it — ${display}. Anyone else?`, 'MORE_DRIVERS')
      }
      return go("What's their name and age?", 'OTHER_DRIVER_INFO')
    },

    VEHICLE_YEAR(text) {
      const { year, make, model } = extractVehicleInfo(text)
      pendingVehicle = { year, make, model }

      if (year && make && model) {
        return go(`Got it — a ${year} ${make} ${model}. How do you mainly use it: commuting to work, personal trips, or business?`, 'VEHICLE_USE')
      }
      if (year && make) {
        return go(`Got it, a ${year} ${make}. What's the model?`, 'VEHICLE_MODEL')
      }
      if (year) {
        return go(`A ${year} — what's the make and model?`, 'VEHICLE_MAKE_MODEL')
      }
      return retry('What year, make, and model is your vehicle? For example: "2021 Honda Civic"')
    },

    VEHICLE_MODEL(text) {
      pendingVehicle.model = text.trim()
      const { year, make, model } = pendingVehicle
      return go(`How do you mainly use the ${make} ${model}: commuting, personal trips, or business?`, 'VEHICLE_USE')
    },

    VEHICLE_MAKE_MODEL(text) {
      const { make, model } = extractVehicleInfo(text)
      pendingVehicle.make = make
      pendingVehicle.model = model
      return go("How do you mainly use it — commuting to work, personal trips, or business?", 'VEHICLE_USE')
    },

    VEHICLE_USE(text) {
      const use = extractVehicleUse(text)
      if (use) {
        pendingVehicle.use = use
        return go("About how many miles do you drive per year?", 'VEHICLE_MILES')
      }
      return retry("How do you mainly use the vehicle — commuting, personal/leisure, or business?")
    },

    VEHICLE_MILES(text) {
      const miles = extractMiles(text)
      if (miles !== null) {
        pendingVehicle.annual_miles = miles
        return go("Do you own the vehicle outright, are you still making loan payments, or is it a lease?", 'VEHICLE_OWNERSHIP')
      }
      return retry("About how many miles a year do you drive? A rough estimate is fine.")
    },

    VEHICLE_OWNERSHIP(text) {
      const ownership = extractOwnership(text)
      if (ownership) {
        pendingVehicle.ownership = ownership
        if (ownership === 'financed' || ownership === 'leased') {
          return go("What's the name of your lender or leasing company?", 'LIENHOLDER')
        }
        pendingVehicle.lienholder = ''
        data.vehicles.push({ ...pendingVehicle })
        pendingVehicle = {}
        return go("Any other vehicles you'd like to add to the policy?", 'MORE_VEHICLES')
      }
      return retry("Do you own the vehicle outright, have a loan on it, or is it a lease?")
    },

    LIENHOLDER(text) {
      pendingVehicle.lienholder = text.replace(/\b(it'?s|my|the|through|from|with|via)\b/gi, '').trim()
      data.vehicles.push({ ...pendingVehicle })
      pendingVehicle = {}
      return go("Any other vehicles to add to the policy?", 'MORE_VEHICLES')
    },

    MORE_VEHICLES(text) {
      if (isYes(text)) {
        return go("What year, make, and model is the next one?", 'VEHICLE_YEAR')
      }
      return go("Are you currently covered by an auto insurance policy?", 'CURRENTLY_INSURED')
    },

    CURRENTLY_INSURED(text) {
      if (isYes(text)) {
        data.current_insurance.currently_insured = true
        // Check if they mentioned carrier in the same message
        const stripped = text.replace(/\b(yes|yeah|yep|with|through|by|i'?m|i am|insured|covered|currently|have)\b/gi, '').trim()
        if (stripped.length > 2) {
          const years = extractNumber(stripped)
          const carrier = stripped.replace(/\b\d+\s*(years?|yrs?|months?)\b/gi, '').trim()
          if (carrier) data.current_insurance.carrier = carrier
          if (years !== null) {
            data.current_insurance.years_continuous = years
            return go("Are you looking for basic liability coverage only, or full coverage that includes comprehensive and collision?", 'COVERAGE_LEVEL')
          }
        }
        return go("Who's your current insurance carrier?", 'INSURANCE_CARRIER')
      }
      if (isNo(text)) {
        data.current_insurance.currently_insured = false
        return go("No worries. Roughly how long has it been since you had coverage?", 'LAPSE_DURATION')
      }
      return retry("Are you currently covered by an auto insurance policy?")
    },

    INSURANCE_CARRIER(text) {
      // Try to extract years from the same message ("State Farm, about 3 years")
      const years = extractNumber(text)
      const hasYearWord = /\b(year|yr|month)\b/i.test(text)
      const carrier = text
        .replace(/\b(with|through|by|i'?m|i am|insured|covered|currently|about|around|for|roughly)\b/gi, '')
        .replace(/\b\d+\s*(years?|yrs?|months?)\b/gi, '')
        .replace(/[,\.!]/g, ' ').trim().replace(/\s+/g, ' ')

      data.current_insurance.carrier = carrier || text.trim()

      if (years !== null && hasYearWord) {
        data.current_insurance.years_continuous = years
        return go("Are you looking for basic liability only, or full coverage (comprehensive + collision)?", 'COVERAGE_LEVEL')
      }
      return go("How long have you been continuously insured? Switching carriers is fine — just the total time you've had coverage.", 'INSURANCE_YEARS')
    },

    INSURANCE_YEARS(text) {
      const years = extractNumber(text)
      data.current_insurance.years_continuous = years !== null ? years : 1
      return go("Are you looking for basic liability coverage only, or full coverage (comprehensive + collision)?", 'COVERAGE_LEVEL')
    },

    LAPSE_DURATION(text) {
      const n = extractNumber(text)
      if (n !== null) {
        const isYears = /\byear/i.test(text)
        data.current_insurance.lapse_months = isYears ? n * 12 : n
      } else {
        data.current_insurance.lapse_months = 0
      }
      return go("Are you looking for basic liability coverage only, or full coverage (comprehensive + collision)?", 'COVERAGE_LEVEL')
    },

    COVERAGE_LEVEL(text) {
      const t = text.toLowerCase()
      if (/\b(full|comprehensive|collision|complete|everything)\b/.test(t)) {
        data.coverage_preferences.coverage_level = 'full coverage'
        return go("What deductible would you prefer for comp and collision? The most common options are $250, $500, or $1,000.", 'DEDUCTIBLE')
      }
      if (/\b(basic|liability|minimum|state minimum|just liability)\b/.test(t)) {
        data.coverage_preferences.coverage_level = 'liability only'
        return go("Would you like to add roadside assistance, rental car reimbursement, both, or neither?", 'EXTRAS')
      }
      if (/\b(not sure|unsure|don'?t know|recommend|suggestion|what.?s best)\b/.test(t)) {
        return go("Good question! If you have a loan or lease, full coverage is typically required by the lender. If you own your car outright, liability-only is an option — though full coverage gives more protection. Which direction are you leaning?", 'COVERAGE_LEVEL')
      }
      return retry("Are you looking for basic liability only, or full coverage that includes comprehensive and collision?")
    },

    DEDUCTIBLE(text) {
      const ded = extractDeductible(text)
      if (ded !== null) {
        data.coverage_preferences.deductible = ded
        return go("Almost done! Would you like roadside assistance, rental car reimbursement, both, or neither?", 'EXTRAS')
      }
      return retry("What deductible would you like? $250, $500, or $1,000 are the most common choices.")
    },

    EXTRAS(text) {
      const { roadside, rental } = extractExtras(text)
      data.coverage_preferences.roadside_assistance = roadside
      data.coverage_preferences.rental_reimbursement = rental
      return finish()
    },

    DONE() {
      return { message: "Your quote info has already been submitted. Feel free to start over if you need to make any changes!", isComplete: false, quoteData: null }
    },
  }

  return {
    getInitialMessage: () =>
      "Hi there! I'm **Steve**, and I'll help you get a personal auto insurance quote today — should only take a few minutes.\n\nTo kick things off, what's your name and how old are you?",

    process(userText) {
      const handler = handlers[step]
      if (!handler) return { message: "Something went wrong. Please refresh and try again.", isComplete: false, quoteData: null }
      return handler(userText.trim())
    },
  }
}
