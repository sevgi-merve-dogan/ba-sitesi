#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, contracterror,
    Address, Env, String, Symbol, Vec, symbol_short,
};

// ─── Error types ────────────────────────────────────────────────────────────

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum Error {
    NotInitialized = 1,
    AlreadyInitialized = 2,
    Unauthorized = 3,
    AlreadyVerified = 4,
    NotVerified = 5,
    RequestNotFound = 6,
    AlreadyFunded = 7,
    InvalidCategory = 8,
}

// ─── Data types ─────────────────────────────────────────────────────────────

#[contracttype]
#[derive(Clone, Debug)]
pub struct AidRequest {
    pub id: u32,
    pub student: Address,
    pub student_name: String,
    pub school: String,
    pub description: String,
    pub amount: i128,
    pub category: Symbol,  // "food" | "book"
    pub funded: bool,
    pub donor: Option<Address>,
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Admin,
    FoodIssuer,
    BookIssuer,
    VerifiedStudent(Address),
    StudentName(Address),
    AidRequest(u32),
    RequestCount,
    Merchant(Address, Symbol),
}

// ─── Contract ────────────────────────────────────────────────────────────────

#[contract]
pub struct StudentAidContract;

#[contractimpl]
impl StudentAidContract {

    /// Initialize with admin and token issuers
    pub fn __constructor(
        env: Env,
        admin: Address,
        food_issuer: Address,
        book_issuer: Address,
    ) {
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::FoodIssuer, &food_issuer);
        env.storage().instance().set(&DataKey::BookIssuer, &book_issuer);
        env.storage().instance().set(&DataKey::RequestCount, &0u32);
    }

    // ── Admin helpers ──────────────────────────────────────────────────────

    fn require_admin(env: &Env) {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        admin.require_auth();
    }

    pub fn get_admin(env: Env) -> Address {
        env.storage().instance().get(&DataKey::Admin).unwrap()
    }

    // ── Student verification ───────────────────────────────────────────────

    /// Admin registers a verified student (called after email verification)
    pub fn register_student(
        env: Env,
        student: Address,
        student_name: String,
    ) -> Result<(), Error> {
        Self::require_admin(&env);

        let key = DataKey::VerifiedStudent(student.clone());
        if env.storage().persistent().get::<_, bool>(&key).unwrap_or(false) {
            return Err(Error::AlreadyVerified);
        }

        env.storage().persistent().set(&key, &true);
        env.storage()
            .persistent()
            .set(&DataKey::StudentName(student), &student_name);

        env.storage()
            .persistent()
            .extend_ttl(&key, 100, 518400);

        Ok(())
    }

    pub fn is_verified(env: Env, student: Address) -> bool {
        let key = DataKey::VerifiedStudent(student);
        env.storage().persistent().get::<_, bool>(&key).unwrap_or(false)
    }

    // ── Aid requests ───────────────────────────────────────────────────────

    pub fn create_request(
        env: Env,
        student: Address,
        student_name: String,
        school: String,
        description: String,
        amount: i128,
        category: Symbol,
    ) -> Result<u32, Error> {
        student.require_auth();

        // Only verified students
        let verified_key = DataKey::VerifiedStudent(student.clone());
        if !env.storage().persistent().get::<_, bool>(&verified_key).unwrap_or(false) {
            return Err(Error::NotVerified);
        }

        // Validate category
        let food = symbol_short!("food");
        let book = symbol_short!("book");
        if category != food && category != book {
            return Err(Error::InvalidCategory);
        }

        let id: u32 = env.storage().instance().get(&DataKey::RequestCount).unwrap_or(0);
        let new_id = id + 1;

        let request = AidRequest {
            id: new_id,
            student,
            student_name,
            school,
            description,
            amount,
            category,
            funded: false,
            donor: None,
        };

        let req_key = DataKey::AidRequest(new_id);
        env.storage().persistent().set(&req_key, &request);
        env.storage().persistent().extend_ttl(&req_key, 100, 518400);
        env.storage().instance().set(&DataKey::RequestCount, &new_id);

        Ok(new_id)
    }

    pub fn get_request(env: Env, id: u32) -> Result<AidRequest, Error> {
        let key = DataKey::AidRequest(id);
        env.storage()
            .persistent()
            .get(&key)
            .ok_or(Error::RequestNotFound)
    }

    pub fn get_request_count(env: Env) -> u32 {
        env.storage()
            .instance()
            .get(&DataKey::RequestCount)
            .unwrap_or(0)
    }

    /// Mark a request as funded (called after on-chain payment is confirmed)
    pub fn mark_funded(
        env: Env,
        donor: Address,
        request_id: u32,
    ) -> Result<(), Error> {
        donor.require_auth();

        let key = DataKey::AidRequest(request_id);
        let mut request: AidRequest = env
            .storage()
            .persistent()
            .get(&key)
            .ok_or(Error::RequestNotFound)?;

        if request.funded {
            return Err(Error::AlreadyFunded);
        }

        request.funded = true;
        request.donor = Some(donor);

        env.storage().persistent().set(&key, &request);

        Ok(())
    }

    // ── Merchant management ────────────────────────────────────────────────

    pub fn add_merchant(
        env: Env,
        merchant: Address,
        category: Symbol,
    ) -> Result<(), Error> {
        Self::require_admin(&env);

        let key = DataKey::Merchant(merchant, category);
        env.storage().persistent().set(&key, &true);

        Ok(())
    }

    pub fn is_approved_merchant(env: Env, merchant: Address, category: Symbol) -> bool {
        let key = DataKey::Merchant(merchant, category);
        env.storage().persistent().get::<_, bool>(&key).unwrap_or(false)
    }
}

// ─── Tests ───────────────────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::testutils::Address as _;

    #[test]
    fn test_register_and_verify_student() {
        let env = Env::default();
        env.mock_all_auths();

        let admin = Address::generate(&env);
        let food_issuer = Address::generate(&env);
        let book_issuer = Address::generate(&env);

        let contract_id = env.register(StudentAidContract, (&admin, &food_issuer, &book_issuer));
        let client = StudentAidContractClient::new(&env, &contract_id);

        let student = Address::generate(&env);
        let name = String::from_str(&env, "Ali Yilmaz");

        assert!(!client.is_verified(&student));
        client.register_student(&student, &name).unwrap();
        assert!(client.is_verified(&student));
    }

    #[test]
    fn test_create_request() {
        let env = Env::default();
        env.mock_all_auths();

        let admin = Address::generate(&env);
        let food_issuer = Address::generate(&env);
        let book_issuer = Address::generate(&env);

        let contract_id = env.register(StudentAidContract, (&admin, &food_issuer, &book_issuer));
        let client = StudentAidContractClient::new(&env, &contract_id);

        let student = Address::generate(&env);
        client.register_student(&student, &String::from_str(&env, "Test Student")).unwrap();

        let id = client.create_request(
            &student,
            &String::from_str(&env, "Test Student"),
            &String::from_str(&env, "Test University"),
            &String::from_str(&env, "I need help with food"),
            &50,
            &symbol_short!("food"),
        ).unwrap();

        assert_eq!(id, 1);

        let req = client.get_request(&id).unwrap();
        assert_eq!(req.amount, 50);
        assert!(!req.funded);
    }
}
